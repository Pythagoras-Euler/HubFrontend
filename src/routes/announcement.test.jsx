// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createContext } from "react";
import { createRoot } from "react-dom/client";

vi.mock("../context", () => ({ AppContext: createContext({}), CacheContext: createContext({}) }));
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: key => key }) }));
vi.mock("../components/usercard", () => ({ default: () => null }));
vi.mock("../components/markdown", () => ({ default: ({ children }) => <span>{children}</span> }));
vi.mock("../components/timedelta", () => ({ default: () => null }));
vi.mock("../components/click-speed-dial", () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock("../functions", () => ({
    makeRequests: vi.fn(), makeRequestsWithAuth: vi.fn(), customAxios: vi.fn(),
    checkUserPerm: () => true, checkPerm: () => true, getAuthToken: () => "test-token",
}));

import Announcement from "./announcement";
import { AppContext, CacheContext } from "../context";
import { customAxios, makeRequestsWithAuth } from "../functions";

const announcement = { announcementid: 1, title: "Test announcement", content: "Test content", type: { id: 0 }, orderid: 0, is_private: false, is_pinned: false, author: {}, timestamp: 0 };
let root, container, items;
const click = element => act(async () => element.dispatchEvent(new MouseEvent("click", { bubbles: true })));
const settleTransition = () => act(async () => new Promise(resolve => setTimeout(resolve, 300)));

beforeEach(async () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    window.loading = 0;
    items = [{ ...announcement, language: "zh", original: { title: announcement.title, content: announcement.content }, translations: { en: { title: "English title", content: "English body" } }, available_languages: ["zh", "en"] }];
    makeRequestsWithAuth.mockImplementation(async () => [{ list: items, total_pages: 2 }]);
    customAxios.mockImplementation(async () => { items = []; return { status: 204 }; });
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => root.render(
        <AppContext.Provider value={{ apiPath: "/api", curUID: 1, curUser: {}, userSettings: { language: "zh" }, curUserPerm: [], announcementTypes: [{ id: 0, name: "News" }], memberUIDs: [], users: {}, allPerms: {} }}>
            <CacheContext.Provider value={{ cache: { announcement: { announcements: [], page: 1, totalPages: 2 } }, setCache: () => {} }}>
                <Announcement />
            </CacheContext.Provider>
        </AppContext.Provider>
    ));
});

afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    vi.clearAllMocks();
});

describe("announcement deletion", () => {
    it("closes the confirmation and removes the backdrop after success", async () => {
        await click(container.querySelector('button[aria-label="delete"]'));
        const dialog = document.querySelector('[role="dialog"]');
        expect(dialog.textContent).toContain("Test announcement");
        await click([...dialog.querySelectorAll("button")].find(button => button.textContent === "delete"));
        await settleTransition();
        expect(customAxios).toHaveBeenCalledWith(expect.objectContaining({ method: "DELETE", url: "/api/announcements/1" }));
        expect(document.querySelector('[role="dialog"]')).toBeNull();
        expect(document.querySelector(".MuiBackdrop-root")).toBeNull();
        expect(container.textContent).not.toContain("Test announcement");
        expect(document.body.textContent).toContain("announcement_deleted");
        expect(window.loading).toBe(0);
    });

    it("allows cancelling and then opening the confirmation again", async () => {
        await click(container.querySelector('button[aria-label="delete"]'));
        await click([...document.querySelectorAll('[role="dialog"] button')].find(button => button.textContent === "cancel"));
        await settleTransition();
        expect(document.querySelector(".MuiBackdrop-root")).toBeNull();
        expect(customAxios).not.toHaveBeenCalled();
        await click(container.querySelector('button[aria-label="delete"]'));
        expect(document.querySelector('[role="dialog"]').textContent).toContain("Test announcement");
    });

    it("refreshes the current page after deletion", async () => {
        await click(container.querySelector('button[aria-label="Go to page 2"]'));
        makeRequestsWithAuth.mockClear();
        await click(container.querySelector('button[aria-label="delete"]'));
        await click([...document.querySelectorAll('[role="dialog"] button')].find(button => button.textContent === "delete"));
        await settleTransition();
        expect(makeRequestsWithAuth).toHaveBeenCalledWith(["/api/announcements/list?page_size=10&page=2"]);
    });
});


describe("announcement languages", () => {
    it("defaults to account language and switches to the available translation", async () => {
        expect(container.textContent).toContain("Test announcement");
        expect(container.textContent).not.toContain("English title");
        await click([...container.querySelectorAll("button")].find(button => button.textContent === "English"));
        expect(container.textContent).toContain("English title");
        expect(container.textContent).toContain("English body");
        expect(container.textContent).not.toContain("Test announcement");
    });

    it("opens original and translation together even while reading the translation", async () => {
        await click([...container.querySelectorAll("button")].find(button => button.textContent === "English"));
        await click([...container.querySelectorAll("button")].find(button => button.textContent === "announcement_edit_translation"));
        const dialog = document.querySelector('[role="dialog"]');
        const values = [...dialog.querySelectorAll("input,textarea")].map(input => input.value);
        expect(values).toContain("Test announcement");
        expect(values).toContain("English title");
        expect(values).toContain("English body");
        expect(dialog.textContent).toContain("announcement_translation_language");
    });

    it("saves original text and translations separately", async () => {
        await click([...container.querySelectorAll("button")].find(button => button.textContent === "announcement_edit_translation"));
        const dialog = document.querySelector('[role="dialog"]');
        await click([...dialog.querySelectorAll("button")].find(button => button.textContent === "edit"));
        expect(customAxios).toHaveBeenCalledWith(expect.objectContaining({ method: "PATCH", data: expect.objectContaining({
            language: "zh", title: "Test announcement", content: "Test content",
            translations: { en: { title: "English title", content: "English body" } },
        }) }));
    });
});


describe("announcement authoring defaults", () => {
    it("creates with the account language selected and an add-translation button", async () => {
        await click(container.querySelector('button[aria-label="create"]'));
        const dialog = document.querySelector('[role="dialog"]');
        expect(dialog.textContent).toContain("announcement_add_translation");
        const selects = [...dialog.querySelectorAll('[role="combobox"]')];
        expect(selects[0].textContent).toBe("中文");
        await click([...dialog.querySelectorAll("button")].find(button => button.textContent === "announcement_add_translation"));
        expect(dialog.textContent).toContain("announcement_translation_language");
        expect(dialog.querySelectorAll("textarea").length).toBeGreaterThan(0);
    });

    it("allows assigning language and adding a translation to a legacy article", async () => {
        delete items[0].language;
        items[0].translations = {};
        items[0].available_languages = [];
        await click(container.querySelector('button[aria-label="edit"]'));
        const dialog = document.querySelector('[role="dialog"]');
        const language = dialog.querySelector('[role="combobox"]');
        expect(language.getAttribute("aria-disabled")).not.toBe("true");
        expect([...dialog.querySelectorAll("input")].some(input => input.value === "Test announcement")).toBe(true);
        await click([...dialog.querySelectorAll("button")].find(button => button.textContent === "announcement_add_translation"));
        expect(dialog.textContent).toContain("announcement_translation_language");
    });
});

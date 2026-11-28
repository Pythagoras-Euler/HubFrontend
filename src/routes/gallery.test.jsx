// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, createContext } from "react";
import { createRoot } from "react-dom/client";
vi.mock("../context", () => ({ AppContext: createContext({}) }));
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: key => key }) }));
vi.mock("../functions", () => ({ customAxios: vi.fn(), checkUserPerm: vi.fn(() => true), getAuthToken: () => "test-token" }));
import Gallery from "./gallery";
import { AppContext } from "../context";
import { customAxios, checkUserPerm } from "../functions";

let root, container;
const image = { id: "a".repeat(64), url: "https://example.com/i.png", description: "Test photo", visible: true, pinned: false, favorites: 2, favorited: false };
const click = element => act(async () => element.dispatchEvent(new MouseEvent("click", { bubbles: true })));
const button = (text, parent = document) => [...parent.querySelectorAll('button')].find(item => item.textContent.includes(text));
beforeEach(async () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    checkUserPerm.mockReturnValue(true);
    customAxios.mockImplementation(async options => options.method === "PUT" ? { status: 200, data: { favorites: 3, favorited: true } } : options.method === "PATCH" ? { status: 204 } : { status: 200, data: { images: [{ ...image }] } });
    container = document.createElement("div"); document.body.append(container); root = createRoot(container);
    await act(async () => root.render(<AppContext.Provider value={{ apiPath: "/api", curUserPerm: [], setWebConfig: vi.fn() }}><Gallery /></AppContext.Provider>));
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.clearAllMocks(); });

it("shows descriptions and updates favorite counts from the server", async () => {
    expect(container.textContent).toContain("Test photo");
    expect(container.textContent).toContain("· 2");
    await click(button("gallery_favorite", container));
    expect(customAxios).toHaveBeenCalledWith(expect.objectContaining({ method: "PUT", data: { favorite: true } }));
    expect(container.textContent).toContain("gallery_unfavorite");
    expect(container.textContent).toContain("· 3");
});
it("cancel discards draft pin changes, while save persists the display choice", async () => {
    await click(button("gallery_manage", container));
    let dialog = document.querySelector('[role="dialog"]');
    const checkboxes = dialog.querySelectorAll('input[type="checkbox"]');
    await click(checkboxes[1]);
    expect(checkboxes[0].disabled).toBe(true);
    await click(button("cancel", dialog));
    await act(async () => new Promise(resolve => setTimeout(resolve, 250)));
    expect(customAxios.mock.calls.some(([options]) => options.method === "PATCH")).toBe(false);
    await click(button("gallery_manage", container));
    dialog = document.querySelector('[role="dialog"]');
    expect(dialog.querySelectorAll('input[type="checkbox"]')[1].checked).toBe(false);
    await click(dialog.querySelectorAll('input[type="checkbox"]')[1]);
    await click(button("save", dialog));
    expect(customAxios).toHaveBeenCalledWith(expect.objectContaining({ method: "PATCH", data: { gallery: [expect.objectContaining({ pinned: true, visible: true })] } }));
});
it("rejects oversize files before sending an upload", async () => {
    await click(button("gallery_manage", container));
    const file = new File(["x"], "large.png", { type: "image/png" });
    Object.defineProperty(file, 'size', { value: 30 * 1024 * 1024 + 1 });
    const input = document.querySelector('input[type="file"]');
    Object.defineProperty(input, 'files', { value: [file] });
    await act(async () => input.dispatchEvent(new Event('change', { bubbles: true })));
    expect(document.body.textContent).toContain("gallery_size_limit");
    expect(customAxios.mock.calls.some(([options]) => options.method === "POST")).toBe(false);
});

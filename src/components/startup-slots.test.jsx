// @vitest-environment jsdom
import { act, createContext } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
vi.mock("../context", () => ({ AppContext: createContext({}), ThemeContext: createContext({}) }));
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: key => key }) }));
vi.mock("react-helmet-async", () => ({ HelmetProvider: ({children}) => children, Helmet: () => null }));
vi.mock("../functions", () => ({ customAxios: vi.fn(), getAuthToken: () => "test", readLS: () => null,
    writeLS: vi.fn(), loadImageAsBase64: async () => "", FetchProfile: async () => ({member:false}), makeRequestsAuto: vi.fn() }));
import { AppContext, ThemeContext } from "../context";
import { customAxios, makeRequestsAuto } from "../functions";
import Loader from "./loader";
import EventSlots from "./event-slots";
let root, container;
const state = { version: 3, total_slots: 25, open: false, bookings: [], can_manage: true };
beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    window.isElectron = false; window.dhhost = "test"; localStorage.clear();
    vi.clearAllMocks(); container = document.createElement("div"); document.body.append(container); root = createRoot(container);
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.useRealTimers(); });
async function render(child) {
    const context = {apiPath:"/api",curUID:1,webConfig:null,vtcLogo:"",setWebConfig:vi.fn(),setTitle:vi.fn(),
        setApiPath:vi.fn(),setApiVersion:vi.fn(),setUserConfig:vi.fn(),setApiConfig:vi.fn(),
        setAllRoles:vi.fn(),setAllPerms:vi.fn(),setAllRanks:vi.fn(),setVtcLogo:vi.fn(),setVtcBanner:vi.fn(),setVtcBackground:vi.fn(),loadLanguages:vi.fn(),loadADPlugins:vi.fn()};
    await act(async () => root.render(<AppContext.Provider value={context}><ThemeContext.Provider value={{setThemeSettings:vi.fn()}}>{child}</ThemeContext.Provider></AppContext.Provider>));
}
it("reopens the server's 25 slots and shows backend failures", async () => {
    customAxios.mockImplementation(async request => request.method === "POST" ? {status:409,data:{detail:"State changed"}} : {status:200,data:state});
    await render(<EventSlots eventid={1}/>);
    const button = [...container.querySelectorAll("button")].find(button => button.textContent.includes("配置并开放"));
    await act(async () => button.click());
    const request = customAxios.mock.calls.find(([request]) => request.method === "POST")[0];
    expect(request.data.total_slots).toBe(25); expect(request.timeout).toBe(15000);
    expect(container.textContent).toContain("State changed"); expect(container.querySelector('input[type="number"]').disabled).toBe(false);
});
it("leaves a hung startup with an error and a retry control", async () => {
    vi.useFakeTimers(); customAxios.mockImplementation(() => new Promise(() => {}));
    const loaded = vi.fn(); await render(<Loader onLoaderLoaded={loaded}/>);
    await act(async () => vi.advanceTimersByTimeAsync(26000));
    expect(container.textContent).toContain("drivers_hub_is_experiencing_a_temporary_outage");
    expect([...container.querySelectorAll("button")].some(button => button.textContent === "refresh")).toBe(true);
    expect(loaded).not.toHaveBeenCalled();
});
it("exposes a failed cold preload instead of silently retaining loading", async () => {
    vi.useFakeTimers(); customAxios.mockResolvedValue({status:200,data:{name:"Test",api_host:"",abbr:"api"}});
    makeRequestsAuto.mockImplementation(async requests => requests.some(request => request.url === "/api/config") ? [undefined,[],{},[]] : requests.length === 2 ? [{version:"test"},{database:"available"}] : [{}]);
    await render(<Loader onLoaderLoaded={vi.fn()}/>);
    await act(async () => vi.advanceTimersByTimeAsync(10));
    expect(container.textContent).toContain("error_occurred");
    expect(container.querySelector("button").textContent).toBe("refresh");
});

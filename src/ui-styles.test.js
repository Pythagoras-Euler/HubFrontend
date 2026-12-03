import { describe, it, expect } from "vitest";
import { createTheme } from "@mui/material/styles";
import { getDispatchTheme, dispatchHeader } from "./dispatch-style";
import { getDeepBlueTheme, getDeepBlueHeader } from "./deepblue-style";
import { UI_STYLES, isDeepBlueStyle, usesCompactLayout } from "./ui-styles";
import { getLoginHeroUrl } from "./login-hero";

describe("independent interface styles", () => {
    it("uses an editable game photo URL with an existing fleet image default", () => {
        expect(getLoginHeroUrl({ login_hero_url: " https://photos.example.invalid/ets2.jpg " })).toBe("https://photos.example.invalid/ets2.jpg");
        for (const login_hero_url of [undefined, "", " /photo.jpg", "javascript:alert(1)", "data:image/png;base64,a", "https://user:pass@example.com/i.jpg", "x".repeat(2049)]) {
            expect(getLoginHeroUrl({ login_hero_url }, "/hub/")).toBe("/hub/fleet/assets/hero-bg.jpg");
        }
    });
    it("keeps classic fallback and Dispatch recognition separate", () => {
        expect(UI_STYLES).toEqual(["classic", "dispatch", "deepblue"]);
        for (const value of [undefined, null, {}, { ui_style: "classic" }, { ui_style: "unknown" }]) {
            expect(usesCompactLayout(value)).toBe(false);
            expect(isDeepBlueStyle(value)).toBe(false);
        }
        expect(usesCompactLayout({ ui_style: "dispatch" })).toBe(true);
        expect(isDeepBlueStyle({ ui_style: "dispatch" })).toBe(false);
        expect(usesCompactLayout({ ui_style: "deepblue" })).toBe(true);
        expect(isDeepBlueStyle({ ui_style: "deepblue" })).toBe(true);
    });
    it("does not mutate existing Dispatch definitions when switched repeatedly", () => {
        const light = JSON.stringify(getDispatchTheme("light"));
        const dark = JSON.stringify(getDispatchTheme("dark"));
        const header = JSON.stringify(dispatchHeader);
        for (const mode of ["dark", "light", "dark"]) {
            const theme = createTheme(getDeepBlueTheme(mode));
            expect(theme.palette.mode).toBe(mode);
            expect(theme.shape.borderRadius).toBe(8);
            expect(theme.components.MuiCard.styleOverrides.root.borderRadius).toBe(12);
            expect(theme.palette.success.main).not.toBe(theme.palette.info.main);
            getDeepBlueHeader();
        }
        expect(JSON.stringify(getDispatchTheme("light"))).toBe(light);
        expect(JSON.stringify(getDispatchTheme("dark"))).toBe(dark);
        expect(JSON.stringify(dispatchHeader)).toBe(header);
        expect(getDispatchTheme("light").shape.borderRadius).toBe(0);
        expect(getDispatchTheme("dark").shape.borderRadius).toBe(0);
    });
    it("does not override external maps, canvases or global typography", () => {
        const theme = getDeepBlueTheme("dark");
        expect(theme.typography.fontFamily).toBeUndefined();
        const css = JSON.stringify(theme);
        for (const selector of [".ol-", "canvas", "iframe", ".fc-", "filter:"]) expect(css).not.toContain(selector);
    });
});

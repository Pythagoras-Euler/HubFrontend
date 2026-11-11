import { useContext, useMemo } from "react";
import { createTheme, useMediaQuery } from "@mui/material";
import { AppContext, ThemeContext } from "./context";
import { getDesignTokens } from "./designs";

export function useHubTheme() {
    const { vtcBackground, customBackground, webConfig } = useContext(AppContext);
    const { themeSettings, setThemeSettings } = useContext(ThemeContext);
    const prefersDarkMode = useMediaQuery("(prefers-color-scheme: dark)");
    const themeMode = useMemo(() => (themeSettings.theme === "auto" ? (prefersDarkMode ? "dark" : "light") : themeSettings.theme), [themeSettings.theme, prefersDarkMode]);
    const muiTheme = { dark: "dark", light: "light", halloween: "dark" };
    const designTokens = useMemo(() => getDesignTokens({ vtcBackground, customBackground, webConfig }, { themeSettings, setThemeSettings }, themeMode, muiTheme[themeMode], themeSettings.use_custom_theme, themeSettings.theme_background, themeSettings.theme_main, themeSettings.theme_darken_ratio, themeSettings.font_size), [vtcBackground, customBackground, themeSettings, webConfig, themeMode]);
    const theme = useMemo(() => createTheme(designTokens, muiTheme[themeMode]), [designTokens, themeMode]);
    return theme;
}

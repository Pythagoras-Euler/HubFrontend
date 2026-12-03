import { useContext, useMemo } from "react";
import { createTheme, useMediaQuery } from "@mui/material";
import { AppContext, ThemeContext } from "./context";
import { getDispatchTheme, isDispatchStyle } from "./dispatch-style";
import { getDesignTokens } from "./designs";
import { isDeepBlueStyle } from "./ui-styles";
import { getDeepBlueTheme } from "./deepblue-style";

export function useHubTheme() {
    const { vtcBackground, customBackground, webConfig } = useContext(AppContext);
    const { themeSettings, setThemeSettings } = useContext(ThemeContext);
    const prefersDarkMode = useMediaQuery("(prefers-color-scheme: dark)");
    const themeMode = useMemo(() => (themeSettings.theme === "auto" ? (prefersDarkMode ? "dark" : "light") : themeSettings.theme), [themeSettings.theme, prefersDarkMode]);
    const muiTheme = { dark: "dark", light: "light", halloween: "dark" };
    const dispatch = isDispatchStyle(webConfig);
    const deepblue = isDeepBlueStyle(webConfig);
    const designTokens = useMemo(() => (dispatch || deepblue)
        ? getDesignTokens({ vtcBackground, customBackground, webConfig }, { themeSettings },
            themeMode, muiTheme[themeMode], false, null, null, null, themeSettings.font_size)
        : getDesignTokens({ vtcBackground, customBackground, webConfig }, { themeSettings, setThemeSettings },
            themeMode, muiTheme[themeMode], themeSettings.use_custom_theme, themeSettings.theme_background,
            themeSettings.theme_main, themeSettings.theme_darken_ratio, themeSettings.font_size),
    [dispatch, deepblue, vtcBackground, customBackground, themeSettings, webConfig, themeMode, setThemeSettings]);
    return useMemo(() => createTheme(designTokens, deepblue ? getDeepBlueTheme(muiTheme[themeMode]) : dispatch ? getDispatchTheme(muiTheme[themeMode]) : muiTheme[themeMode]),
        [dispatch, deepblue, designTokens, themeMode]);
}

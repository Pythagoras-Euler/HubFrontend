// Visual tokens shared with /fleet/. Custom and seasonal themes remain opt-in.
export function applyFleetTheme(tokens) {
    const dark = tokens.palette.mode === "dark";
    const accent = dark ? "#82b5ff" : "#0e428c";
    const background = dark ? "#0c121e" : "#f3f6fb";
    const panel = dark ? "#131e30" : "#ffffff";
    const line = dark ? "#27364d" : "#d6dfec";
    const hover = dark ? "#1b2e49" : "#e8eff9";
    const selected = dark ? "#19365c" : "#dce9fb";
    const components = { ...tokens.components };
    const override = (name, slot, styles) => {
        const component = components[name] || {};
        const previous = component.styleOverrides?.[slot];
        components[name] = {
            ...component,
            styleOverrides: {
                ...component.styleOverrides,
                [slot]: props => ({
                    ...(typeof previous === "function" ? previous(props) : previous),
                    ...(typeof styles === "function" ? styles(props) : styles),
                }),
            },
        };
    };
    // CssBaseline uses a global style object rather than component slots.
    components.MuiCssBaseline = { styleOverrides: {
        // Override the legacy loading background set inline in index.html.
        body: { backgroundColor: `${background} !important` },
        "::selection": { backgroundColor: selected, color: dark ? "#f1f5fc" : "#0e428c" },
        "a:focus-visible": { outline: `2px solid ${accent}`, outlineOffset: 3 },
    } };
    override("MuiPaper", "root", { backgroundColor: panel, backgroundImage: "none" });
    override("MuiCard", "root", {
        backgroundColor: panel, border: `1px solid ${line}`, borderRadius: 12,
        boxShadow: dark ? "0 4px 18px #00000018" : "0 4px 18px #0e428c08",
    });
    override("MuiAppBar", "root", { backgroundColor: panel, color: dark ? "#f1f5fc" : "#172b46", backgroundImage: "none", borderBottom: `1px solid ${line}`, boxShadow: "none" });
    override("MuiDrawer", "paper", { backgroundColor: panel, backgroundImage: "none", borderColor: line });
    override("MuiDialog", "paper", { backgroundColor: panel, border: `1px solid ${line}`, borderRadius: 12 });
    override("MuiMenu", "list", { backgroundColor: panel });
    override("MuiButton", "root", ({ theme, ownerState }) => {
        const neutral = ["primary", "secondary", "inherit", undefined].includes(ownerState.color);
        const solid = ownerState.variant === "contained";
        return {
            borderRadius: 6, fontWeight: 700, textTransform: "none",
            boxShadow: "none",
            ...(neutral ? {
                backgroundColor: solid ? "#0e428c" : panel,
                color: solid ? "#ffffff" : accent,
                border: `1px solid ${solid ? "#416cab" : line}`,
                "&:hover": { backgroundColor: solid ? "#1556ae" : hover, color: solid ? "#ffffff" : accent, boxShadow: "none" },
            } : {}),
            "&.Mui-disabled": { backgroundColor: dark ? "#202e42" : "#e2e8f0", color: dark ? "#8998ad" : "#68768a", borderColor: line },
            "&.Mui-focusVisible": { outline: `2px solid ${neutral ? accent : theme.palette[ownerState.color]?.main}`, outlineOffset: 3 },
        };
    });
    override("MuiIconButton", "root", { "&:hover": { backgroundColor: hover }, "&.Mui-focusVisible": { outline: `2px solid ${accent}`, outlineOffset: 2 } });
    override("MuiListItemButton", "root", {
        borderRadius: 6,
        "&:hover": { backgroundColor: hover },
        "&.Mui-selected": { backgroundColor: selected, color: accent, boxShadow: `inset 3px 0 ${accent}`, "& .MuiListItemIcon-root": { color: accent } },
        "&.Mui-selected:hover": { backgroundColor: selected },
        "&.Mui-focusVisible": { outline: `2px solid ${accent}`, outlineOffset: -2 },
    });
    override("MuiOutlinedInput", "root", {
        borderRadius: 6,
        "& .MuiOutlinedInput-notchedOutline": { borderColor: line },
        "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: accent },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: accent },
    });
    override("MuiFormLabel", "root", { "&.Mui-focused": { color: accent } });
    for (const name of ["MuiCheckbox", "MuiRadio"]) {
        override(name, "root", ({ theme, ownerState }) => ({
            color: dark ? "#a8b5c9" : "#52647b",
            "&.Mui-checked": { color: ["primary", "secondary", "default", undefined].includes(ownerState.color) ? accent : theme.palette[ownerState.color]?.main },
            "&.Mui-disabled": { color: theme.palette.action.disabled },
        }));
    }
    override("MuiTab", "root", { textTransform: "none", fontWeight: 600, "&.Mui-selected": { color: accent } });
    override("MuiTabs", "indicator", { backgroundColor: accent });
    override("MuiTableCell", "root", { borderColor: line });
    override("MuiTableCell", "head", { backgroundColor: dark ? "#101a2b" : "#edf2fa", color: dark ? "#bcc9dc" : "#36506f", fontWeight: 700 });
    override("MuiTableRow", "root", { "&.MuiTableRow-hover:hover": { backgroundColor: hover } });
    override("MuiTooltip", "tooltip", { backgroundColor: dark ? "#27364d" : "#172b46", color: "#f1f5fc", borderRadius: 6 });
    return {
        ...tokens,
        darkenRatio: dark ? 0.12 : 0.04,
        shape: { borderRadius: 8 },
        typography: { ...tokens.typography, fontFamily: "Inter, 'Segoe UI', 'Microsoft YaHei', 'Open Sans', sans-serif" },
        palette: {
            ...tokens.palette,
            primary: { main: accent, contrastText: dark ? "#0c121e" : "#ffffff" },
            secondary: { main: dark ? "#a8b5c9" : "#52647b" },
            background: { default: background, paper: panel },
            text: { primary: dark ? "#f1f5fc" : "#172b46", secondary: dark ? "#a8b5c9" : "#52647b" },
            divider: line,
        },
        components,
    };
}

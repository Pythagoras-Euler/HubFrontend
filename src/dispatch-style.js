export const isDispatchStyle = config => config?.ui_style === "dispatch";

const brandBlue = "#0e428c";
const accent = brandBlue;
export const dispatchIconStyle = { bgcolor: "#e8eff9", color: brandBlue };
const sidebar = "#16283f";
const surface = "#ffffff";
const canvas = "#eef3fa";

export const dispatchTheme = {
    shape: { borderRadius: 0 },
    typography: {
        h5: { fontSize: "1.08rem", fontWeight: 700 },
        h6: { fontSize: "1rem", fontWeight: 600 },
    },
    palette: {
        background: { default: canvas, paper: surface },
        text: { primary: "#1d2c40", secondary: "#52657d" },
        info: { main: accent, light: "#93b9e8", dark: "#0a326c", contrastText: "#ffffff" },
        success: { main: brandBlue, light: "#93b9e8", dark: "#0a326c", contrastText: "#ffffff" },
    },
    components: {
        MuiPaper: { styleOverrides: { root: { borderRadius: 0 } } },
        MuiButton: { styleOverrides: { root: { borderRadius: 0 } } },
        MuiListItemButton: { styleOverrides: { root: { borderRadius: 0 } } },
        MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 0 } } },
        MuiChip: { styleOverrides: { root: { borderRadius: 0 } } },
        MuiTooltip: { styleOverrides: { tooltip: { borderRadius: 0 } } },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 0,
                    backgroundColor: surface,
                    border: "1px solid #d3dfed",
                    boxShadow: "0 2px 5px #1e3a5f0d",
                },
            },
        },
        MuiMenu: { styleOverrides: { list: { backgroundColor: surface } } },
        MuiDialog: { styleOverrides: { paper: { backgroundColor: surface } } },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    "&.hub-sidebar": {
                        color: "#eef4fc",
                        background: sidebar,
                        borderRight: 0,
                        "& .MuiList-root": { marginLeft: 0, marginRight: 0 },
                        "& .MuiListItemIcon-root": { color: "#bfd0e6", minWidth: 32 },
                        "& .MuiListItemButton-root": {
                            minHeight: 36,
                            padding: "3px 20px",
                            margin: 0,
                            width: "100%",
                            borderRadius: 0,
                            "&.Mui-selected, &.Mui-selected:hover": { backgroundColor: "#bfd7f4", color: "#16283f" },
                            "&.Mui-selected .MuiListItemIcon-root": { color: brandBlue },
                            "&:hover": { backgroundColor: "#233d5e" },
                        },
                        "& .MuiDivider-root": { borderColor: "#3d5270" },
                    },
                },
            },
        },
    },
};

export const dispatchHeader = {
    "& a": { color: "inherit" },
    "& .hub-header-control": {
        color: "#ffffff", border: "1px solid #ffffff80", backgroundColor: "#ffffff0d",
        borderRadius: 0, width: 36, height: 36, padding: "6px", flexShrink: 0,
        "&:hover": { color: "#ffffff", backgroundColor: "#ffffff26", borderColor: "#ffffff" },
        "&.Mui-focusVisible": { outline: "2px solid #ffffff", outlineOffset: 2 },
    },
    "& .hub-language-button": { width: "auto", minWidth: 64, padding: "6px 10px" },
    "& .user-profile": { margin: "4px 0", padding: "4px 6px", borderRadius: 0 },
    backgroundColor: brandBlue,
    color: "#ffffff",
    "& .MuiToolbar-root": { minHeight: 58, gap: 1 },
    "& .user-profile:hover": { backgroundColor: "#123563" },
    "& .user-avatar": { width: 34, height: 34, borderRadius: 0 },
    "& .user-name": { fontSize: "0.92rem", maxWidth: { xs: 95, sm: 220 }, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
    "& .user-info": { display: { xs: "none", sm: "block" } },
    "& .user-role": { fontSize: "0.74rem", opacity: 0.9 },
};

export function getDispatchTheme(mode = "light") {
    if (mode !== "dark") return dispatchTheme;
    const paper = "#152338";
    return {
        ...dispatchTheme,
        palette: {
            ...dispatchTheme.palette, mode: "dark",
            background: { default: "#0b1423", paper },
            text: { primary: "#e8effa", secondary: "#b2c1d6" },
            divider: "#30455f",
            info: { main: "#82b5ff", light: "#accfff", dark: "#4a91e0", contrastText: "#0b1423" },
            success: { main: "#82b5ff", light: "#accfff", dark: "#4a91e0", contrastText: "#0b1423" },
        },
        components: {
            ...dispatchTheme.components,
            MuiCssBaseline: { styleOverrides: { body: { backgroundColor: "#0b1423 !important", color: "#e8effa" } } },
            MuiCard: { styleOverrides: { root: { borderRadius: 0, backgroundColor: paper, border: "1px solid #30455f", boxShadow: "0 2px 5px #00000026" } } },
            MuiMenu: { styleOverrides: { list: { backgroundColor: paper } } },
            MuiDialog: { styleOverrides: { paper: { backgroundColor: paper } } },
        },
    };
}

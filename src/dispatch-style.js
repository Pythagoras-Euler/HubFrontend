export const isDispatchStyle = config => config?.ui_style === "dispatch";

const accent = "#586b34";
const brandBlue = "#0e428c";
const sidebar = "#202823";
const surface = "#ffffff";
const canvas = "#edf0e9";

export const dispatchTheme = {
    shape: { borderRadius: 0 },
    typography: {
        h5: { fontSize: "1.08rem", fontWeight: 700 },
        h6: { fontSize: "1rem", fontWeight: 600 },
    },
    palette: {
        background: { default: canvas, paper: surface },
        text: { primary: "#222920", secondary: "#525d51" },
        info: { main: accent },
        success: { main: "#466934" },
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
                    border: "1px solid #d8ded3",
                    boxShadow: "0 2px 5px #2837250d",
                },
            },
        },
        MuiMenu: { styleOverrides: { list: { backgroundColor: surface } } },
        MuiDialog: { styleOverrides: { paper: { backgroundColor: surface } } },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    "&.hub-sidebar": {
                        color: "#f1f4ef",
                        background: sidebar,
                        borderRight: 0,
                        "& .MuiList-root": { marginLeft: 0, marginRight: 0 },
                        "& .MuiListItemIcon-root": { color: "#c6d2c3", minWidth: 32 },
                        "& .MuiListItemButton-root": {
                            minHeight: 36,
                            padding: "3px 20px",
                            margin: 0,
                            width: "100%",
                            borderRadius: 0,
                            "&.Mui-selected, &.Mui-selected:hover": { backgroundColor: "#c6d594", color: "#202823" },
                            "&.Mui-selected .MuiListItemIcon-root": { color: "#202823" },
                            "&:hover": { backgroundColor: "#344037" },
                        },
                        "& .MuiDivider-root": { borderColor: "#47534a" },
                    },
                },
            },
        },
    },
};

export const dispatchHeader = {
    "& .user-profile": { margin: "4px 0", padding: "4px 6px", borderRadius: 0 },
    backgroundColor: brandBlue,
    color: "#ffffff",
    "& .MuiToolbar-root": { minHeight: 58, gap: 1 },
    "& .user-profile:hover": { backgroundColor: "#123563" },
    "& .user-avatar": { width: 34, height: 34, borderRadius: 0 },
    "& .user-name": { fontSize: "0.92rem", maxWidth: { xs: 95, sm: 220 }, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
    "& .user-role": { fontSize: "0.74rem", opacity: 0.9 },
};

import { dispatchHeader } from "./dispatch-style";
import "./fonts/orbitron/orbitron.css";

const brand = "#0e428c";
const font = '"Orbitron", "Open Sans", sans-serif';

export function getDeepBlueTheme(mode = "dark") {
    const dark = mode === "dark";
    const canvas = dark ? "#0b1423" : "#eef3fa";
    const paper = dark ? "#101b2e" : "#ffffff";
    const raised = dark ? "#14223a" : "#f7faff";
    const text = dark ? "#e8eff8" : "#1d2c40";
    const muted = dark ? "#a1b2cc" : "#52657d";
    const line = dark ? "#ffffff14" : "#d3dfed";
    const blue = dark ? "#79aeff" : brand;
    return {
        mode, uiStyle: "deepblue",
        shape: { borderRadius: 8 },
        typography: {
            h5: { fontSize: "1.08rem", fontWeight: 700 },
            h6: { fontSize: "1rem", fontWeight: 600 },
        },
        palette: {
            mode, background: { default: canvas, paper }, text: { primary: text, secondary: muted }, divider: line,
            primary: { main: blue, light: "#a4c8ff", dark: dark ? "#4a91e0" : "#0a326c", contrastText: dark ? canvas : "#ffffff" },
            secondary: { main: dark ? "#a1b2cc" : "#52657d", contrastText: dark ? canvas : "#ffffff" },
            info: { main: blue, light: "#a4c8ff", dark: dark ? "#4a91e0" : "#0a326c", contrastText: dark ? canvas : "#ffffff" },
            success: { main: dark ? "#55d98c" : "#197447", contrastText: dark ? canvas : "#ffffff" },
            warning: { main: dark ? "#f5c75d" : "#8c5b00", contrastText: dark ? canvas : "#ffffff" },
            error: { main: dark ? "#ff8d9a" : "#bf2940", contrastText: dark ? canvas : "#ffffff" },
        },
        components: {
            MuiCssBaseline: { styleOverrides: { body: { backgroundColor: canvas, color: text } } },
            MuiPaper: { styleOverrides: { root: { backgroundColor: paper, backgroundImage: "none" } } },
            MuiCard: { styleOverrides: { root: {
                borderRadius: 12, backgroundColor: raised,
                backgroundImage: dark ? "linear-gradient(180deg, #ffffff06, transparent 55%)" : "none",
                border: `1px solid ${line}`, boxShadow: dark ? "0 3px 12px #00000012" : "0 3px 12px #1e3a5f08",
            } } },
            MuiButton: { styleOverrides: { root: ({ ownerState, theme }) => {
                const color = theme.palette[ownerState.color]?.main || blue;
                const solid = ownerState.variant === "contained";
                return {
                    borderRadius: 7, textTransform: "none", boxShadow: "none",
                    border: `1px solid ${ownerState.variant === "text" ? "transparent" : solid ? color : line}`,
                    backgroundColor: solid ? color : ownerState.variant === "text" ? "transparent" : paper,
                    color: solid ? theme.palette.getContrastText(color) : color,
                    "&:hover": { boxShadow: "none", backgroundColor: solid ? (theme.palette[ownerState.color]?.dark || brand) : raised },
                    "&.Mui-disabled": { color: dark ? "#7788a1" : "#738197", backgroundColor: dark ? "#1c2a3e" : "#e5ebf4", borderColor: line },
                    "&.Mui-focusVisible": { outline: `2px solid ${blue}`, outlineOffset: 3 },
                };
            } } },
            MuiIconButton: { styleOverrides: { root: { borderRadius: 7, borderColor: line, backgroundColor: "transparent", "&:hover": { backgroundColor: dark ? "#ffffff0a" : "#0e428c0a" } } } },
            MuiOutlinedInput: { styleOverrides: { root: {
                borderRadius: 8, backgroundColor: dark ? "#0c1728" : "#ffffff",
                "& .MuiOutlinedInput-notchedOutline": { borderColor: dark ? "#2c4c78" : "#bacce5" },
                "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: blue },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: blue },
            } } },
            MuiChip: { styleOverrides: { root: { borderRadius: 7 } } },
            MuiTooltip: { styleOverrides: { tooltip: { borderRadius: 7 } } },
            MuiDialog: { styleOverrides: { paper: { borderRadius: 12, backgroundColor: paper, border: `1px solid ${line}` } } },
            MuiMenu: { styleOverrides: { paper: { borderRadius: 8 }, list: { backgroundColor: paper } } },
            MuiTableCell: { styleOverrides: { root: { borderBottomColor: line }, head: { color: muted, backgroundColor: dark ? "#101b2e" : "#edf3fc" } } },
            MuiListItemButton: { styleOverrides: { root: { borderRadius: 7, "&.Mui-selected, &.Mui-selected:hover": { backgroundColor: dark ? "#1a63cf26" : "#e4eeff" } } } },
            MuiDrawer: { styleOverrides: { paper: {
                "&.hub-sidebar": {
                    color: "#c6d7ec", background: "linear-gradient(180deg, #0f1d36, #0c1628)", borderRight: "1px solid #ffffff0f",
                    "& .MuiList-root": { marginLeft: 0, marginRight: 0 },
                    "& .MuiListItemIcon-root": { color: "#93a7c4", minWidth: 32 },
                    "& .MuiListItemButton-root": {
                        minHeight: 36, padding: "3px 20px", borderRadius: 7,
                        "&.Mui-selected, &.Mui-selected:hover": { background: "linear-gradient(90deg, #1a63cf52, #1a63cf0f)", color: "#eaf2ff", boxShadow: "inset 2px 0 #4f98ff" },
                        "&.Mui-selected .MuiListItemIcon-root": { color: "#a8ccff" },
                        "&:hover": { backgroundColor: "#ffffff0a" },
                    },
                    "& .MuiDivider-root": { borderColor: "#ffffff0f" },
                },
            } } },
        },
    };
}

export function getDeepBlueHeader() {
    return {
        ...dispatchHeader,
        backgroundColor: "#0f1d32", backgroundImage: "linear-gradient(180deg, #14223a, #0b1423)",
        boxShadow: "none", borderBottom: "1px solid #ffffff0f",
        "& .hub-header-control": {
            ...dispatchHeader["& .hub-header-control"], borderRadius: "7px", borderColor: "#ffffff26",
            backgroundColor: "#0a121f80", color: "#dceaff",
            "&:hover": { color: "#ffffff", backgroundColor: "#1a63cf38", borderColor: "#79aeff" },
        },
        "& .user-profile": { ...dispatchHeader["& .user-profile"], borderRadius: "8px" },
        "& .user-avatar": { ...dispatchHeader["& .user-avatar"], borderRadius: "7px" },
        "& .user-profile:hover": { backgroundColor: "#ffffff09" },
    };
}

export const deepBlueNumberStyle = { fontFamily: font, fontSize: "1.25rem", letterSpacing: ".025em", lineHeight: 1.5 };
export const deepBlueBadgeStyle = { bgcolor: "#1b3456", color: "#a8ccff" };

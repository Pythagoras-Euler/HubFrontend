// Layout is shared with Dispatch; its theme and all classic branches stay independent.
export const UI_STYLES = ["classic", "dispatch", "deepblue"];
export const isDeepBlueStyle = config => config?.ui_style === "deepblue";
export const usesCompactLayout = config => ["dispatch", "deepblue"].includes(config?.ui_style);

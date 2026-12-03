import { MenuItem, TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import { UI_STYLES } from "../ui-styles";

export default function UIStyleSelect({ value, onChange }) {
    const { t } = useTranslation();
    return <TextField select fullWidth size="small" label={t("ui_style")}
        value={UI_STYLES.includes(value) ? value : "classic"} onChange={onChange}>
        {UI_STYLES.map(style => <MenuItem key={style} value={style}>{t(`ui_style_${style}`)}</MenuItem>)}
    </TextField>;
}

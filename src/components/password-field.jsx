import { useState } from "react";
import { useTranslation } from "react-i18next";
import { IconButton, InputAdornment, TextField } from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

// Each field owns its visibility. Leaving the field hides its value again.
export default function PasswordField({ slotProps = {}, disabled, onBlur, ...props }) {
    const [visible, setVisible] = useState(false);
    const { t } = useTranslation();
    const label = visible ? t("hide_password", { defaultValue: "Hide password" }) : t("show_password", { defaultValue: "Show password" });
    return <TextField
        {...props}
        disabled={disabled}
        type={visible && !disabled ? "text" : "password"}
        onBlur={event => {
            if (!event.relatedTarget?.hasAttribute("data-password-toggle")) setVisible(false);
            onBlur?.(event);
        }}
        slotProps={{
            ...slotProps,
            input: ownerState => {
                const inputProps = typeof slotProps.input === "function" ? slotProps.input(ownerState) : slotProps.input;
                return {
                    ...inputProps,
                    endAdornment: <>
                        {inputProps?.endAdornment}
                        <InputAdornment position="end">
                            <IconButton
                                type="button"
                                data-password-toggle="true"
                                aria-label={label}
                                aria-pressed={visible && !disabled}
                                title={label}
                                disabled={disabled}
                                edge="end"
                                onMouseDown={event => event.preventDefault()}
                                onClick={() => setVisible(value => !value)}
                                onBlur={() => setVisible(false)}
                            >
                                {visible && !disabled ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                        </InputAdornment>
                    </>,
                };
            },
        }}
    />;
}

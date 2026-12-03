import { useContext } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Alert, Box, Button, Divider, IconButton, TextField, Typography } from "@mui/material";
import CloseRounded from "@mui/icons-material/CloseRounded";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSteam, faDiscord } from "@fortawesome/free-brands-svg-icons";
import { AppContext } from "../context";
import { setPageLanguage } from "../i18n";
import PasswordField from "./password-field";
import { getLoginHeroUrl } from "../login-hero";
import "./deepblue-login.css";

// Presentation only: the parent owns the existing auth/CAPTCHA/MFA flow.
export default function DeepBlueLogin({ email, password, setEmail, setPassword, authDisabled, action, showPasswordHint, onAction }) {
    const { t, i18n } = useTranslation();
    const { webConfig, vtcLogo, apiConfig } = useContext(AppContext);
    const navigate = useNavigate();
    const chinese = (i18n.resolvedLanguage || i18n.language || "en").startsWith("zh");
    const defaultHero = getLoginHeroUrl({}, import.meta.env.BASE_URL);
    const heroUrl = getLoginHeroUrl(webConfig, import.meta.env.BASE_URL);
    return <Box className="hub-deepblue-login">
        <Box className="deepblue-login-card">
            <Box className="deepblue-login-pane">
                <Box className="deepblue-login-brand">
                    <Box className="deepblue-login-mark">{vtcLogo ? <img src={vtcLogo} alt="" /> : <span>{webConfig.abbr || "DBH"}</span>}</Box>
                    <Box sx={{ minWidth: 0 }}>
                        <Typography className="deepblue-brand-name">{webConfig.name}</Typography>
                        <Typography className="deepblue-brand-sub">{t("deepblue_fleet_center")}</Typography>
                    </Box>
                    <Button className="deepblue-login-language" size="small" variant="outlined" aria-label={t(chinese ? "switch_page_to_en" : "switch_page_to_zh")} onClick={() => setPageLanguage(chinese ? "en" : "zh")}>
                        {chinese ? "EN" : "中文"}
                    </Button>
                    <IconButton className="deepblue-login-close" aria-label={t("close")} size="small" onClick={() => navigate("/")}><CloseRounded fontSize="small" /></IconButton>
                </Box>
                <Typography component="h1" className="deepblue-login-title">{t("deepblue_welcome", { name: webConfig.abbr || webConfig.name })}</Typography>
                <Typography className="deepblue-login-lede">{t("deepblue_login_intro")}</Typography>
                <Box className="deepblue-login-socials">
                    <Button variant="outlined" disabled={authDisabled} startIcon={<FontAwesomeIcon icon={faSteam} />} onClick={() => navigate("/auth/steam/redirect")}>{t("deepblue_sign_in_with", { provider: "Steam" })}</Button>
                    <Button variant="outlined" disabled={authDisabled} startIcon={<FontAwesomeIcon icon={faDiscord} />} onClick={() => navigate("/auth/discord/redirect")}>{t("deepblue_sign_in_with", { provider: "Discord" })}</Button>
                </Box>
                <Divider className="deepblue-login-divider">{t("deepblue_or_email")}</Divider>
                <Box component="form" noValidate onSubmit={event => { event.preventDefault(); if (!authDisabled) onAction("login"); }}>
                    <TextField fullWidth margin="normal" label={t("email")} placeholder={t("deepblue_email_placeholder")} slotProps={{ inputLabel: { shrink: true } }} name="email" type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} />
                    <PasswordField fullWidth margin="normal" label={t("password")} placeholder={t("deepblue_password_placeholder")} slotProps={{ inputLabel: { shrink: true } }} name="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} />
                    <Box sx={{ display: "flex", justifyContent: "flex-end" }}><Button type="button" variant="text" size="small" disabled={authDisabled} onClick={() => onAction("reset-password")}>{t("forgot_your_password")}</Button></Box>
                    {showPasswordHint && <Alert severity="warning" sx={{ mt: 1 }}>{t("password_three_failures")}</Alert>}
                    {(showPasswordHint || action === "register") && <Typography variant="body2" sx={{ mt: 1 }}>{t("password_requirements")}</Typography>}
                    <Button className="deepblue-login-submit" type="submit" variant="contained" fullWidth disabled={authDisabled}>{t(authDisabled && action === "login" ? "logging_in" : "login")}</Button>
                    {apiConfig.register_methods.includes("email") && <Box className="deepblue-login-register"><Typography variant="body2">{t("deepblue_no_account")}</Typography><Button type="button" variant="text" size="small" disabled={authDisabled} onClick={() => onAction("register")}>{t("register")}</Button></Box>}
                </Box>
            </Box>
            <Box className="deepblue-login-hero" aria-hidden="true">
                <img src={heroUrl} alt="" onError={event => {
                    if (event.currentTarget.getAttribute("src") !== defaultHero) event.currentTarget.src = defaultHero;
                }} />
                <Box className="deepblue-login-hero-tag">{webConfig.name}</Box>
            </Box>
        </Box>
    </Box>;
}

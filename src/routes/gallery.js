import { useState, useEffect, useContext } from "react";
import { useTranslation } from "react-i18next";
import { AppContext } from "../context";
import { Box, Card, CardContent, CardActions, Button, Typography, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Checkbox, FormControlLabel, Stack, Snackbar, Alert, LinearProgress } from "@mui/material";
import { customAxios as axios, checkUserPerm, getAuthToken } from "../functions";

const MAX_BYTES = 30 * 1024 * 1024;
const Gallery = () => {
    const { t } = useTranslation();
    const { apiPath, curUserPerm, setWebConfig } = useContext(AppContext);
    const canManage = checkUserPerm(curUserPerm, ["administrator", "manage_gallery"]);
    const [images, setImages] = useState([]);
    const [draft, setDraft] = useState([]);
    const [editing, setEditing] = useState(false);
    const [busy, setBusy] = useState(false);
    const [loading, setLoading] = useState(true);
    const [notice, setNotice] = useState(null);
    const [preview, setPreview] = useState(null);
    const [external, setExternal] = useState("");
    const [favoriteBusy, setFavoriteBusy] = useState({});
    const headers = () => getAuthToken() ? { Authorization: `Bearer ${getAuthToken()}` } : {};
    const request = async (path, options = {}) => {
        const response = await axios({ url: `${apiPath}/client/${path}`, headers: headers(), ...options });
        if (!response.status || response.status >= 400 || response.data?.error) throw new Error(response.data?.error || t("gallery_request_failed"));
        return response;
    };
    const report = error => setNotice({ severity: "error", message: error.message || t("gallery_request_failed") });
    const load = async () => {
        setLoading(true);
        try { setImages((await request("gallery")).data.images); }
        catch (error) { report(error); }
        finally { setLoading(false); }
    };
    useEffect(() => { load(); }, [apiPath, canManage]);
    const update = (index, values) => setDraft(items => items.map((item, i) => i === index ? { ...item, ...values } : item));
    const importImage = async (source, file) => {
        if (source === "upload" && (!file || file.size > MAX_BYTES)) {
            report(new Error(t("gallery_size_limit"))); return;
        }
        setBusy(true);
        try {
            const response = await request(`gallery/images?source=${source}`, {
                method: "POST", data: source === "upload" ? file : { url: external },
                headers: { ...headers(), "Content-Type": source === "upload" ? "application/octet-stream" : "application/json" },
            });
            if (draft.some(item => item.url === response.data.url)) throw new Error(t("gallery_duplicate"));
            setDraft(items => [...items, { ...response.data, description: "", visible: true, pinned: false, cols: 1, rows: 1 }]);
            setExternal("");
        } catch (error) { report(error); }
        finally { setBusy(false); }
    };
    const save = async () => {
        setBusy(true);
        try {
            const gallery = draft.map(({ url, description, visible = true, pinned = false, cols = 1, rows = 1 }) => ({ url, description, visible, pinned, cols, rows }));
            await request("config/global/gallery", { method: "PATCH", data: { gallery } });
            setWebConfig(config => ({ ...config, gallery }));
            setEditing(false);
            await load();
            setNotice({ severity: "success", message: t("gallery_updated") });
        } catch (error) { report(error); }
        finally { setBusy(false); }
    };
    const favorite = async image => {
        if (!getAuthToken()) { report(new Error(t("gallery_login_favorite"))); return; }
        setFavoriteBusy(current => ({ ...current, [image.id]: true }));
        try {
            const result = await request(`gallery/${image.id}/favorite`, { method: "PUT", data: { favorite: !image.favorited } });
            setImages(items => items.map(item => item.id === image.id ? { ...item, ...result.data } : item));
        } catch (error) { report(error); }
        finally { setFavoriteBusy(current => ({ ...current, [image.id]: false })); }
    };
    const move = (index, offset) => setDraft(items => {
        const next = [...items];
        [next[index], next[index + offset]] = [next[index + offset], next[index]];
        return next;
    });
    return <>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Typography variant="h5">{t("gallery")}</Typography>
            <Stack direction="row" spacing={1}>
                <Button onClick={load} disabled={loading}>{t("gallery_refresh")}</Button>
                {canManage && <Button variant="contained" disabled={loading} onClick={() => { setDraft(images.map(item => ({ ...item }))); setEditing(true); }}>{t("gallery_manage")}</Button>}
            </Stack>
        </Stack>
        {loading && <LinearProgress />}
        {!loading && !images.length && <Typography sx={{ py: 6, textAlign: "center" }}>{t("no_image")}</Typography>}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }, gap: 2 }}>
            {[...images].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned)).map(image => <Card key={image.id}>
                <Box component="button" onClick={() => setPreview(image)} aria-label={image.description || t("image")} sx={{ border: 0, p: 0, width: "100%", cursor: "pointer", background: "transparent" }}>
                    <Box component="img" src={image.url} alt={image.description || ""} loading="lazy" sx={{ width: "100%", height: 240, objectFit: "cover", display: "block" }} />
                </Box>
                <CardContent>
                    <Typography sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{image.description}</Typography>
                    {image.pinned && <Typography variant="caption" color="primary">{t("gallery_pinned")}</Typography>}
                    {image.visible === false && !image.pinned && <Typography variant="caption">{t("gallery_hidden")}</Typography>}
                </CardContent>
                <CardActions><Button disabled={favoriteBusy[image.id]} onClick={() => favorite(image)} aria-pressed={!!image.favorited}>{image.favorited ? "★" : "☆"} {t(image.favorited ? "gallery_unfavorite" : "gallery_favorite")} · {image.favorites || 0}</Button></CardActions>
            </Card>)}
        </Box>
        <Dialog open={editing} onClose={() => !busy && setEditing(false)} fullWidth maxWidth="md">
            <DialogTitle>{t("gallery_manage")}</DialogTitle>
            <DialogContent>
                <Typography variant="body2" sx={{ mb: 2 }}>{t("gallery_upload_note")}</Typography>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ mb: 3 }}>
                    <TextField label={t("gallery_external_url")} value={external} onChange={event => setExternal(event.target.value)} fullWidth disabled={busy} />
                    <Button disabled={busy || !external.trim()} onClick={() => importImage("external")}>{t("gallery_import")}</Button>
                    <Button component="label" disabled={busy} variant="outlined">{t("gallery_upload")}<input hidden type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; if (file) importImage("upload", file); }} /></Button>
                </Stack>
                {busy && <LinearProgress />}
                {draft.map((image, index) => <Card key={image.id || image.url} variant="outlined" sx={{ mb: 2, p: 2 }}>
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                        <Box component="img" src={image.url} alt="" sx={{ width: { xs: "100%", sm: 160 }, height: 120, objectFit: "cover", borderRadius: 1 }} />
                        <Box sx={{ flex: 1 }}>
                            <TextField label={t("gallery_description")} multiline minRows={2} value={image.description || ""} onChange={event => update(index, { description: event.target.value })} inputProps={{ maxLength: 2000 }} fullWidth disabled={busy} />
                            <FormControlLabel label={t("gallery_visible")} control={<Checkbox checked={image.visible !== false || !!image.pinned} disabled={busy || !!image.pinned} onChange={event => update(index, { visible: event.target.checked })} />} />
                            <FormControlLabel label={t("gallery_pin")} control={<Checkbox checked={!!image.pinned} disabled={busy} onChange={event => update(index, { pinned: event.target.checked, ...(event.target.checked ? { visible: true } : {}) })} />} />
                        </Box>
                    </Stack>
                    <Stack direction="row" justifyContent="flex-end">
                        <Button disabled={busy || index === 0} onClick={() => move(index, -1)}>{t("gallery_move_up")}</Button>
                        <Button disabled={busy || index === draft.length - 1} onClick={() => move(index, 1)}>{t("gallery_move_down")}</Button>
                        <Button color="error" disabled={busy} onClick={() => setDraft(items => items.filter((_, i) => i !== index))}>{t("delete")}</Button>
                    </Stack>
                </Card>)}
            </DialogContent>
            <DialogActions><Button disabled={busy} onClick={() => setEditing(false)}>{t("cancel")}</Button><Button disabled={busy} variant="contained" onClick={save}>{t("save")}</Button></DialogActions>
        </Dialog>
        <Dialog open={!!preview} onClose={() => setPreview(null)} fullWidth maxWidth="lg">
            <DialogContent>{preview && <><Box component="img" src={preview.url} alt={preview.description || ""} sx={{ width: "100%", maxHeight: "75vh", objectFit: "contain" }} /><Typography sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{preview.description}</Typography></>}</DialogContent>
            <DialogActions><Button onClick={() => setPreview(null)}>{t("close")}</Button></DialogActions>
        </Dialog>
        <Snackbar open={!!notice} autoHideDuration={6000} onClose={() => setNotice(null)}><Alert severity={notice?.severity || "info"} onClose={() => setNotice(null)}>{notice?.message}</Alert></Snackbar>
    </>;
};
export default Gallery;

export const TITLE_LIMIT = 200;
export const CONTENT_LIMIT = 10000;
// Match Python's character count, including Unicode symbols, spaces and Markdown.
export const characterCount = value => Array.from(value || "").length;

export function validateAnnouncement(title, content, language, translations, type, orderId) {
    for (const [lang, version] of [[language, { title, content }], ...Object.entries(translations)]) {
        for (const [field, limit] of [["title", TITLE_LIMIT], ["content", CONTENT_LIMIT]]) {
            const value = version?.[field];
            const variables = { language: lang === "zh" ? "中文" : "English", limit };
            if (typeof value !== "string" || !value.trim()) return { key: `announcement_${field}_required`, variables };
            if (characterCount(value) > limit) return { key: `announcement_${field}_too_long`, variables };
        }
    }
    if (!Number.isInteger(Number(type)) || Math.abs(Number(type)) > 2147483647) return { key: "announcement_type_invalid" };
    if (String(orderId).trim() === "" || !Number.isInteger(Number(orderId)) || Math.abs(Number(orderId)) > 2147483647) return { key: "announcement_order_invalid" };
    return null;
}

const validationCodes = new Set([
    "announcement_title_required", "announcement_content_required", "announcement_title_too_long", "announcement_content_too_long",
    "announcement_language_invalid", "announcement_translations_invalid", "announcement_language_locked", "announcement_type_invalid", "announcement_order_invalid", "announcement_payload_invalid",
]);

export function announcementError(response, tr) {
    const data = response?.data;
    if (validationCodes.has(data?.error_code)) return tr(data.error_code, {
        language: data.language === "en" ? "English" : data.language === "zh" ? "中文" : tr("announcement_original"),
        limit: data.limit || (data.field === "title" ? TITLE_LIMIT : CONTENT_LIMIT),
    });
    const status = response?.status || 0;
    if (!status) return tr(/timeout/i.test(response?.error || response?.message || "") ? "announcement_request_timeout" : "announcement_network_error");
    const key = { 401: "announcement_session_expired", 403: "announcement_permission_denied", 404: "announcement_missing", 413: "announcement_request_too_large", 429: "announcement_rate_limited" }[status];
    if (key) return tr(key);
    if (status >= 500) return tr("announcement_server_error");
    const detail = typeof data?.error === "string" ? data.error : "";
    return tr("announcement_request_failed", { status, detail: detail ? `: ${detail}` : "" });
}

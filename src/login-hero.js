export function getLoginHeroUrl(config, baseUrl = "/") {
    const fallback = `${baseUrl}fleet/assets/hero-bg.jpg`;
    const value = typeof config?.login_hero_url === "string" ? config.login_hero_url.trim() : "";
    if (!value || value.length > 2048) return fallback;
    try {
        const url = new URL(value);
        return ["http:", "https:"].includes(url.protocol) && url.hostname && !url.username && !url.password ? value : fallback;
    } catch {
        return fallback;
    }
}

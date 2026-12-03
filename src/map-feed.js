// ETS2Map can return Data as either a list or a dictionary keyed by player ID.
export function mapFeedPoints(payload, memberIds = []) {
    const data = payload?.Data;
    if (!data || typeof data !== "object") throw new Error("Invalid map feed");
    const members = new Set(memberIds.map(String));
    return Object.values(data)
        .filter(item => item && item.X !== null && item.Y !== null &&
            item.X !== "" && item.Y !== "" &&
            Number.isFinite(Number(item.X)) && Number.isFinite(Number(item.Y)))
        .map(item => ({
            x: Number(item.X), y: Number(item.Y),
            color: members.has(String(item.MpId)) ? "#f39621" : "#158CFB",
            info: { ...item },
        }));
}

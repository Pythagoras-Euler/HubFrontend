export function slotResponse(response) {
    const data = response?.data;
    if (response?.status >= 400 || data?.error || typeof data?.version !== "number") {
        throw new Error(data?.detail || data?.error || response?.error || "Slot service unavailable");
    }
    return data;
}

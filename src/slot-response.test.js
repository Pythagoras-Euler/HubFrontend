import { describe, expect, it } from "vitest";
import { slotResponse } from "./slot-response";

describe("slot responses", () => {
    it("retains server permission and conflict explanations", () => {
        for (const status of [403, 409]) {
            expect(() => slotResponse({ status, data: { detail: "Refresh before retrying" } })).toThrow("Refresh before retrying");
        }
    });
    it("handles transport failure and accepts version zero", () => {
        expect(() => slotResponse({ status: 0, error: "Request timed out" })).toThrow("Request timed out");
        expect(() => slotResponse(undefined)).toThrow("Slot service unavailable");
        expect(slotResponse({ status: 200, data: { version: 0 } })).toEqual({ version: 0 });
    });
});

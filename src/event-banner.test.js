import { describe, expect, it, vi } from "vitest";
import { ParseEventImage, eventDescription } from "./event-banner";

vi.stubGlobal("window", { location: { origin: "https://hub.example" } });

describe("event banners", () => {
    it("prefers the API banner for cards and details", () => {
        const event = { banner_url: "https://hub.example/banner.png", description: '[Image src="/banner.png"]\nText' };
        expect(ParseEventImage([event])[0].image).toBe(event.banner_url);
        expect(eventDescription(event.description)).toBe("Text");
        expect(event.image).toBeUndefined();
    });
    it("honors null and clears stale banners", () => {
        expect(ParseEventImage([{ banner_url: null, image: "stale", description: '[Image src="https://old.example/a.png"]' }])[0].image).toBeUndefined();
    });
    it("supports old servers and descriptions without images", () => {
        expect(ParseEventImage([{ description: '[Image src="/images/a.png"]' }])[0].image).toBe("/images/a.png");
        expect(ParseEventImage([{ description: "Text" }])[0].image).toBeUndefined();
    });
    it("rejects unsafe and malformed URLs", () => {
        for (const source of ["javascript:alert(1)", "data:image/png;base64,x", "https://", "https://user:pass@example.com/a"]) {
            expect(ParseEventImage([{ banner_url: source }])[0].image).toBeUndefined();
            expect(ParseEventImage([{ description: `[Image src="${source}"]` }])[0].image).toBeUndefined();
        }
    });
});

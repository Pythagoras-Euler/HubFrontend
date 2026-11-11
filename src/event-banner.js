const headingImage = /^\[Image src="([^"\r\n]+)"\]/;

export function ParseEventImage(events) {
    return events.map(event => {
        // Only older servers lack this field. Explicit null must not revive an invalid image.
        const source = event.banner_url !== undefined
            ? event.banner_url
            : event.description?.match(headingImage)?.[1];
        let image;
        if (typeof source === "string" && source.trim() && !/[\s\x00-\x1f\x7f\\<>"`]/.test(source.trim())) {
            try {
                const url = new URL(source, window.location.origin);
                if (["http:", "https:"].includes(url.protocol) && !url.username && !url.password) image = source;
            } catch { /* Invalid legacy images have no banner. */ }
        }
        return { ...event, image };
    });
}

export function eventDescription(description) {
    // The original marker may be relative while banner_url is absolute.
    return description.replace(headingImage, "").trimStart();
}

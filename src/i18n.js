import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import de from "./languages/de.json";
import en from "./languages/en.json";
import es from "./languages/es.json";
import nl from "./languages/nl.json";
import pt from "./languages/pt.json";
import zh from "./languages/zh.json";

i18n.use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: {
            de: { translation: de },
            en: { translation: en },
            es: { translation: es },
            nl: { translation: nl },
            pt: { translation: pt },
            zh: { translation: zh },
        },
        fallbackLng: "en",
        detection: {
            order: ["querystring", "cookie", "localStorage", "sessionStorage", "navigator", "htmlTag", "path", "subdomain"],
            // Account language is saved through Settings. The topbar switch only changes the current page.
            caches: [],
            lookupFromPathIndex: 0,
            checkWhitelist: true,
            checkForSimilarInWhitelist: true,
        },
        interpolation: {
            escapeValue: false,
        },
    });

// A quick switch lasts only for this document, including client-side navigation.
let pageLanguage = null;
let languageUser = null;

export function setPageLanguage(language) {
    pageLanguage = language;
    return i18n.changeLanguage(language);
}

export function syncLanguageUser(userId) {
    if (languageUser !== userId) {
        languageUser = userId;
        pageLanguage = null;
    }
}

export function applyUserLanguage(language, resetPageLanguage = false) {
    if (resetPageLanguage) pageLanguage = null;
    return i18n.changeLanguage(pageLanguage || language || "en");
}

export default i18n;

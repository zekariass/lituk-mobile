import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import am from "./locales/am.json";
import ti from "./locales/ti.json";
import so from "./locales/so.json";
import ar from "./locales/ar.json";

export const SUPPORTED_LANGUAGES = {
  en: { label: "English", nativeName: "English" },
  am: { label: "Amharic", nativeName: "አማርኛ" },
  ti: { label: "Tigrinya", nativeName: "ትግርኛ" },
  so: { label: "Somali", nativeName: "Soomaali" },
  ar: { label: "Arabic", nativeName: "العربية" },
} as const;

export type SupportedLanguage = keyof typeof SUPPORTED_LANGUAGES;

const resources = {
  en: { translation: en },
  am: { translation: am },
  ti: { translation: ti },
  so: { translation: so },
  ar: { translation: ar },
};

i18n.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
  compatibilityJSON: "v4",
});

export default i18n;

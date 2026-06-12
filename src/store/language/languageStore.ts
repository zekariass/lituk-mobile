import { create } from "zustand";
import { appStorage } from "@/utils/appStorage";
import i18n from "@/i18n";

type SupportedLocale = "en" | "am" | "ti" | "so" | "ar" | "bg" | "bn" | "es" | "it" | "pa" | "pl" | "pt" | "ro" | "ur" | "zh" | "cs" | "dr" | "el" | "fa" | "fr" | "gu" | "hi" | "hu" | "ku" | "lv" | "ne" | "ps" | "ru" | "sk" | "sq" | "ta" | "tl" | "tr" | "uk";

const SUPPORTED_LOCALES: readonly string[] = ["en", "am", "ti", "so", "ar", "bg", "bn", "es", "it", "pa", "pl", "pt", "ro", "ur", "zh", "cs", "dr", "el", "fa", "fr", "gu", "hi", "hu", "ku", "lv", "ne", "ps", "ru", "sk", "sq", "ta", "tl", "tr", "uk"];

interface LanguageState {
  /** Current i18n locale */
  language: SupportedLocale;
  /** Backend language ID the user selected for content */
  selectedLanguageId: number | null;
  /** Content text direction from backend ("ltr" | "rtl") */
  contentDirection: "ltr" | "rtl";
  /** Change i18n locale */
  setLanguage: (language: SupportedLocale) => void;
  /** Select a content language: persists ID, direction, and updates i18n if supported */
  selectLanguage: (
    languageId: number,
    languageCode: string,
    direction: "ltr" | "rtl",
  ) => Promise<void>;
  /** Hydrate selectedLanguageId from local storage */
  loadSelectedLanguage: () => Promise<void>;
  /** Clear selected language from storage and reset to English */
  clearSelectedLanguage: () => Promise<void>;
}

export const useLanguageStore = create<LanguageState>()((set) => ({
  language: "en",
  selectedLanguageId: null,
  contentDirection: "ltr",

  setLanguage: (language) => {
    i18n.changeLanguage(language);
    set({ language });
  },

  selectLanguage: async (languageId, languageCode, direction) => {
    await appStorage.setItem(
      appStorage.KEYS.SELECTED_LANGUAGE_ID,
      String(languageId),
    );
    await appStorage.setItem(
      appStorage.KEYS.SELECTED_LANGUAGE_CODE,
      languageCode,
    );
    await appStorage.setItem(
      appStorage.KEYS.SELECTED_LANGUAGE_DIRECTION,
      direction ?? "ltr",
    );
    set({ selectedLanguageId: languageId, contentDirection: direction ?? "ltr" });

    if (SUPPORTED_LOCALES.includes(languageCode)) {
      const locale = languageCode as SupportedLocale;
      i18n.changeLanguage(locale);
      set({ language: locale });
    }
  },

  loadSelectedLanguage: async () => {
    try {
      const storedId = await appStorage.getItem(
        appStorage.KEYS.SELECTED_LANGUAGE_ID,
      );
      const storedCode = await appStorage.getItem(
        appStorage.KEYS.SELECTED_LANGUAGE_CODE,
      );
      const storedDirection = await appStorage.getItem(
        appStorage.KEYS.SELECTED_LANGUAGE_DIRECTION,
      );

      if (storedId) {
        set({ selectedLanguageId: Number(storedId) });
      }

      if (storedDirection) {
        set({ contentDirection: storedDirection as "ltr" | "rtl" });
      }

      // Restore i18n locale if the stored code is supported
      if (storedCode && SUPPORTED_LOCALES.includes(storedCode)) {
        const locale = storedCode as SupportedLocale;
        i18n.changeLanguage(locale);
        set({ language: locale });
      }
    } catch {
      // ignore errors on load
    }
  },

  clearSelectedLanguage: async () => {
    await appStorage.removeItem(appStorage.KEYS.SELECTED_LANGUAGE_ID);
    await appStorage.removeItem(appStorage.KEYS.SELECTED_LANGUAGE_CODE);
    await appStorage.removeItem(appStorage.KEYS.SELECTED_LANGUAGE_DIRECTION);
    i18n.changeLanguage("en");
    set({ language: "en", selectedLanguageId: null, contentDirection: "ltr" });
  },
}));

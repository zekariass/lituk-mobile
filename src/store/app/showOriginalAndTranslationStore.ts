import { create } from "zustand";
import { appStorage } from "@/utils/appStorage";

interface ShowOriginalAndTranslationState {
  showOriginalAndTranslation: boolean;
  isLoaded: boolean;
  loadPreference: () => Promise<void>;
  setShowOriginalAndTranslation: (value: boolean) => Promise<void>;
}

export const useShowOriginalAndTranslationStore = create<ShowOriginalAndTranslationState>()((set) => ({
  showOriginalAndTranslation: true,
  isLoaded: false,

  loadPreference: async () => {
    try {
      const stored = await appStorage.getItem(
        appStorage.KEYS.SHOW_ORIGINAL_AND_TRANSLATION,
      );
      set({
        showOriginalAndTranslation: stored !== null ? stored === "true" : true,
        isLoaded: true,
      });
    } catch {
      set({ isLoaded: true });
    }
  },

  setShowOriginalAndTranslation: async (value) => {
    await appStorage.setItem(
      appStorage.KEYS.SHOW_ORIGINAL_AND_TRANSLATION,
      String(value),
    );
    set({ showOriginalAndTranslation: value });
  },
}));

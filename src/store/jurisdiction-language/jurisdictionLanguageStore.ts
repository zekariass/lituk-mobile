import { create } from "zustand";
import type { JurisdictionLanguage } from "@/types/profile";
import { fetchJurisdictionLanguagesForProfile } from "@/api/profile";

interface JurisdictionLanguageState {
  languages: JurisdictionLanguage[];
  isLoading: boolean;
  error: string | null;

  fetchJurisdictionLanguages: (jurisdictionId: number) => Promise<void>;
  reset: () => void;
}

export const useJurisdictionLanguageStore =
  create<JurisdictionLanguageState>()((set) => ({
    languages: [],
    isLoading: false,
    error: null,

    fetchJurisdictionLanguages: async (jurisdictionId) => {
      set({ isLoading: true, error: null });
      try {
        const languages =
          await fetchJurisdictionLanguagesForProfile(jurisdictionId);
        set({ languages, isLoading: false });
      } catch (e: unknown) {
        const message =
          e instanceof Error ? e.message : "Failed to load languages";
        set({ error: message, isLoading: false });
      }
    },

    reset: () => {
      set({ languages: [], isLoading: false, error: null });
    },
  }));

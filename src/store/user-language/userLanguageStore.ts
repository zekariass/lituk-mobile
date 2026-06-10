import { create } from "zustand";
import type { UserLanguageInfo } from "@/types/profile";

interface UserLanguageState {
  userLanguages: UserLanguageInfo[];
  isLoading: boolean;
  error: string | null;

  setUserLanguages: (languages: UserLanguageInfo[]) => void;
  addUserLanguage: (language: UserLanguageInfo) => void;
  removeUserLanguage: (id: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearUserLanguages: () => void;
}

export const useUserLanguageStore = create<UserLanguageState>()((set) => ({
  userLanguages: [],
  isLoading: false,
  error: null,

  setUserLanguages: (languages) => {
    set({ userLanguages: languages });
  },

  addUserLanguage: (language) => {
    set((state) => ({
      userLanguages: [...state.userLanguages, language],
    }));
  },

  removeUserLanguage: (id) => {
    set((state) => ({
      userLanguages: state.userLanguages.filter((l) => l.id !== id),
    }));
  },

  setLoading: (loading) => {
    set({ isLoading: loading });
  },

  setError: (error) => {
    set({ error });
  },

  clearUserLanguages: () => {
    set({ userLanguages: [], isLoading: false, error: null });
  },
}));

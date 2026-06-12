import { useEffect } from "react";
import { useShowOriginalAndTranslationStore } from "@/store/app";

export function useShowOriginalAndTranslationInit() {
  const { isLoaded, loadPreference } = useShowOriginalAndTranslationStore();

  useEffect(() => {
    if (!isLoaded) {
      loadPreference();
    }
  }, [isLoaded, loadPreference]);
}

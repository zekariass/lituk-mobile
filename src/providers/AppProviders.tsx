import { QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { queryClient } from "@/config";
import { useThemeInit } from "@/hooks/useThemeInit";
import { useShowOriginalAndTranslationInit } from "@/hooks/useShowOriginalAndTranslationInit";
import "@/i18n";

interface AppProvidersProps {
  children: React.ReactNode;
}

function ThemeInitializer({ children }: { children: React.ReactNode }) {
  useThemeInit();
  useShowOriginalAndTranslationInit();
  return <>{children}</>;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeInitializer>{children}</ThemeInitializer>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

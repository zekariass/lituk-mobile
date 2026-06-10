import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import { RetryButton } from "./RetryButton";

interface ErrorStateProps {
  icon?: string;
  title?: string;
  message?: string;
  onRetry?: () => void;
  textAlign?: "left" | "right" | "center";
  writingDirection?: "ltr" | "rtl";
}

/**
 * Reusable inline error state.
 * Theme-aware — use inside any screen or section.
 */
export function ErrorState({ icon = "⚠️", title, message, onRetry, textAlign = "center", writingDirection }: ErrorStateProps) {
  const { t } = useTranslation();

  return (
    <View className="flex-1 items-center justify-center p-6">
      <Text className="text-4xl">{icon}</Text>
      <Text className={`mt-4 text-xl font-bold text-gray-900 dark:text-white ${textAlign === "center" ? "text-center" : ""}`} style={{ textAlign: textAlign === "center" ? "center" : textAlign, writingDirection }}>
        {title ?? t("common.errorTitle")}
      </Text>
      <Text className={`mt-2 text-base text-gray-500 dark:text-gray-400${textAlign === "center" ? " text-center" : ""}`} style={{ textAlign: textAlign === "center" ? "center" : textAlign, writingDirection }}>
        {message ?? t("common.errorMessage")}
      </Text>
      {onRetry && <RetryButton onRetry={onRetry} />}
    </View>
  );
}

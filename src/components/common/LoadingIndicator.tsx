import { View, ActivityIndicator, Text } from "react-native";
import { useTranslation } from "react-i18next";
import { brandColors } from "@/config";

interface LoadingStateProps {
  message?: string;
  size?: "small" | "large";
  textAlign?: "left" | "right" | "center";
  writingDirection?: "ltr" | "rtl";
}

/**
 * Reusable inline loading state.
 * Theme-aware — use inside any screen or section.
 */
export function LoadingState({
  message,
  size = "large",
  textAlign = "center",
  writingDirection,
}: LoadingStateProps) {
  const { t } = useTranslation();

  return (
    <View className="flex-1 items-center justify-center p-6">
      <ActivityIndicator size={size} color={brandColors.primary} />
      <Text className={`mt-4 text-base text-gray-500 dark:text-gray-400${textAlign === "center" ? " text-center" : ""}`} style={{ textAlign: textAlign === "center" ? "center" : textAlign, writingDirection }}>
        {message ?? t("common.loading")}
      </Text>
    </View>
  );
}

/** @deprecated Use LoadingState instead */
export const LoadingIndicator = LoadingState;

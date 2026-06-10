import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import { RetryButton } from "./RetryButton";

interface NetworkErrorStateProps {
  onRetry?: () => void;
}

/**
 * Reusable inline network error state.
 * Theme-aware — use inside a screen section that failed due to network.
 */
export function NetworkErrorState({ onRetry }: NetworkErrorStateProps) {
  const { t } = useTranslation();

  return (
    <View className="flex-1 items-center justify-center p-6">
      <Text className="text-5xl">📡</Text>
      <Text className="mt-4 text-center text-xl font-bold text-gray-900 dark:text-white">
        {t("common.noInternet")}
      </Text>
      <Text className="mt-2 text-center text-base text-gray-500 dark:text-gray-400">
        {t("common.noInternetMessage")}
      </Text>
      {onRetry && <RetryButton onRetry={onRetry} />}
    </View>
  );
}

/** @deprecated Use NetworkErrorState instead */
export const NetworkError = NetworkErrorState;

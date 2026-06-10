import { TouchableOpacity, Text } from "react-native";
import { useTranslation } from "react-i18next";

interface RetryButtonProps {
  onRetry: () => void;
  label?: string;
}

/**
 * Reusable themed retry button used across error/empty states.
 */
export function RetryButton({ onRetry, label }: RetryButtonProps) {
  const { t } = useTranslation();

  return (
    <TouchableOpacity
      onPress={onRetry}
      className="mt-6 rounded-xl bg-brand-primary px-8 py-3"
      activeOpacity={0.8}
    >
      <Text className="text-center text-base font-semibold text-white">
        {label ?? t("common.retry")}
      </Text>
    </TouchableOpacity>
  );
}

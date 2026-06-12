import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import { brandColors } from "@/config";

interface RevisionProgressBarProps {
  progress: number;
  currentIndex: number;
  totalQuestions: number;
}

export function RevisionProgressBar({
  progress,
  currentIndex,
  totalQuestions,
}: RevisionProgressBarProps) {
  const { t } = useTranslation();
  return (
    <View className="px-4 pb-2 pt-1">
      <View className="mb-1 flex-row items-center justify-between">
        <Text className="text-xs font-medium text-white dark:text-white/80">
          {t("common.counter", { current: currentIndex + 1, total: totalQuestions })}
        </Text>
        <Text className="text-xs font-medium text-white dark:text-white/80">
          {t("common.percentage", { value: Math.round(progress) })}
        </Text>
      </View>
      <View className="h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-slate-700">
        <View
          className="h-full rounded-full"
          style={{
            width: `${Math.min(100, Math.max(0, progress))}%`,
            backgroundColor: brandColors.primary,
          }}
        />
      </View>
    </View>
  );
}

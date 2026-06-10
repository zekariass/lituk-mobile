import { View, Text } from "react-native";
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
  return (
    <View className="px-4 pb-2 pt-1">
      <View className="mb-1 flex-row items-center justify-between">
        <Text className="text-xs font-medium text-white dark:text-white/80">
          {currentIndex + 1} / {totalQuestions}
        </Text>
        <Text className="text-xs font-medium text-white dark:text-white/80">
          {Math.round(progress)}%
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

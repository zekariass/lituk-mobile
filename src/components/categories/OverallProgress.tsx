import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import { brandColors } from "@/config";
import type { CategoryResponse } from "@/types/category";

type Direction = {
  isRTL: boolean;
  textAlign: "left" | "right";
  writingDirection: "ltr" | "rtl";
  rowDirection: "row" | "row-reverse";
};

interface OverallProgressProps {
  categories: CategoryResponse[];
  direction: Direction;
}

/**
 * Summary component showing overall progress across all displayed categories.
 * Displays completion percentage and completed / total counts.
 */
export function OverallProgress({ categories, direction }: OverallProgressProps) {
  const { t } = useTranslation();

  if (categories.length === 0) return null;

  const totalCategories = categories.length;

  // Resolve progress per category using the same fallback chain
  const resolvedProgress = categories.map((c) => {
    const total =
      c.userProgress?.totalQuestions ?? c.userStats?.totalQuestions ?? c.totalQuestions ?? c.questionCount ?? 0;
    const attempted =
      c.userProgress?.attemptedQuestions ?? c.userStats?.attemptedQuestions ?? c.completedQuestions ?? 0;
    const pct = total > 0 ? Math.round((attempted / total) * 100) : 0;
    return pct;
  });

  const completedCategories = resolvedProgress.filter((p) => p >= 100).length;
  const remaining = totalCategories - completedCategories;

  const totalProgress = resolvedProgress.reduce((sum, p) => sum + p, 0);
  const overallPercent =
    totalCategories > 0
      ? Math.round(totalProgress / totalCategories)
      : 0;

  return (
    <View className="mb-4 rounded-xl bg-gray-50 p-4 dark:bg-slate-800">
      <Text className="mb-2 text-sm font-bold text-gray-900 dark:text-white" style={{ textAlign: direction.textAlign }}>
        {t("categories.overallProgress")}
      </Text>
      <View style={{ flexDirection: direction.rowDirection }} className="items-center gap-3">
        {/* Circular percentage display */}
        <View
          className="h-14 w-14 items-center justify-center rounded-full"
          style={{ backgroundColor: `${brandColors.primary}20` }}
        >
          <Text
            className="text-lg font-bold"
            style={{ color: brandColors.primary }}
          >
            {t("common.percentage", { value: overallPercent })}
          </Text>
        </View>

        {/* Stats */}
        <View className="flex-1">
          <Text className="text-sm text-gray-700 dark:text-gray-300">
            {t("categories.completedCount", {
              completed: completedCategories,
              total: totalCategories,
            })}
          </Text>
          <Text className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            {t("categories.remainingCount", { count: remaining })}
          </Text>
        </View>
      </View>

      {/* Progress bar */}
      <View className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
        <View
          className="h-full rounded-full"
          style={{
            width: `${overallPercent}%`,
            backgroundColor: brandColors.primary,
          }}
        />
      </View>
    </View>
  );
}

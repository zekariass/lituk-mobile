import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ProgressBar } from "./ProgressBar";
import { brandColors } from "@/config";
import { getTranslatedText } from "@/utils/contentTranslation";
import type { CategoryResponse } from "@/types/category";

type Direction = {
  isRTL: boolean;
  textAlign: "left" | "right";
  writingDirection: "ltr" | "rtl";
  rowDirection: "row" | "row-reverse";
};

interface CategoryCardProps {
  category: CategoryResponse;
  /** Currently selected language code for content translation */
  activeLang: string | null;
  /** Direction utilities for RTL/LTR layout */
  direction: Direction;
  /** Whether the user has an active mobile subscription (RevenueCat) */
  hasSubscription: boolean;
  /** Called when the card is pressed (unlocked category) */
  onPress: (category: CategoryResponse) => void;
  /** Called when the history icon is pressed */
  onHistoryPress?: (category: CategoryResponse) => void;
  /** Called when a locked category is pressed */
  onLockedPress?: (category: CategoryResponse) => void;
  /** Whether this category is currently initializing a session */
  isStarting?: boolean;
}

function getProgressColor(percent: number): string {
  if (percent >= 70) return "#3ECFA0";
  if (percent >= 40) return "#FBBF24";
  return "#EF4444";
}

function getAccuracyColor(percent: number): string {
  if (percent >= 80) return "#84CC16";
  if (percent >= 50) return "#FBBF24";
  return "#EF4444";
}

/**
 * Reusable category card matching the design reference.
 *
 * Lock/chevron logic (per user spec):
 * - If isLocked = false OR user has active RevenueCat entitlement → show chevron `>`
 * - If isLocked = true AND no entitlement → show lock icon 🔒
 */
export function CategoryCard({
  category,
  activeLang,
  direction,
  hasSubscription,
  isStarting,
  onPress,
  onHistoryPress,
  onLockedPress,
}: CategoryCardProps) {
  const { t } = useTranslation();

  // Lock logic: locked unless user has subscription override
  const isLocked = (category.isLocked ?? false) && !hasSubscription;
  const hasSubcategories = (category.subcategories ?? []).length > 0;

  // Translated name using reusable content translation utility
  const displayName = getTranslatedText(category, "name", activeLang);

  // Resolve stats using the same fallback chain as the web app
  const totalQuestions =
    category.userProgress?.totalQuestions ??
    category.userStats?.totalQuestions ??
    category.totalQuestions ??
    category.questionCount ??
    0;
  const attemptedQuestions =
    category.userProgress?.attemptedQuestions ??
    category.userStats?.attemptedQuestions ??
    category.completedQuestions ??
    0;

  const progress =
    totalQuestions > 0 ? Math.round((attemptedQuestions / totalQuestions) * 100) : 0;

  const accuracy =
    category.userProgress?.accuracyRate !== undefined ? Math.round(category.userProgress.accuracyRate * 100)
    : category.userStats?.accuracyRate !== undefined ? Math.round(category.userStats.accuracyRate * 100)
    : category.accuracy !== undefined ? Math.round(category.accuracy)
    : undefined;

  const handlePress = () => {
    if (isLocked) {
      onLockedPress?.(category);
      return;
    }
    onPress(category);
  };

  const handleHistoryPress = () => {
    onHistoryPress?.(category);
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.7}
      className={`mb-3 rounded-xl p-4 ${
        isLocked
          ? "border border-gray-600 bg-gray-100/50 dark:bg-slate-800/50"
          : "border-2 border-brand-primary/60 bg-white shadow-sm dark:bg-slate-800"
      }`}
      accessibilityRole="button"
      accessibilityLabel={`${displayName}${isLocked ? `, ${t("categories.locked")}` : ""}`}
      accessibilityHint={
        isLocked
          ? t("categories.tapToUpgrade")
          : hasSubcategories
            ? t("categories.tapToViewSubcategories")
            : t("categories.tapToStartRevision")
      }
    >
      <View style={{ flexDirection: direction.rowDirection }} className="items-center">
        {/* Icon bubble */}
        <View className={`${direction.isRTL ? "ml-3" : "mr-3"} h-11 w-11 items-center justify-center rounded-xl bg-gray-100 dark:bg-slate-700`}>
          <MaterialCommunityIcons
            name="book-open-variant"
            size={24}
            color={isLocked ? "#94A3B8" : brandColors.primary}
          />
        </View>

        {/* Name + locked badge */}
        <View className="flex-1">
          <View className="flex-row items-center">
            <Text
              className={`text-base ${
                isLocked
                  ? "font-semibold text-gray-400 dark:text-gray-500"
                  : "font-extrabold text-gray-900 dark:text-white"
              }`}
              numberOfLines={1}
              style={{ textAlign: direction.textAlign, writingDirection: direction.writingDirection }}
            >
              {displayName}
            </Text>
          </View>
          {hasSubcategories && (
            <Text className="mt-0.5 text-xs text-gray-500 dark:text-gray-400" style={{ textAlign: direction.textAlign }}>
              {(category.subcategories ?? []).length} {t("categories.subcategories")}
            </Text>
          )}
        </View>

        {/* History icon */}
        {onHistoryPress && (
          <TouchableOpacity
            onPress={handleHistoryPress}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            className={`${direction.isRTL ? "ml-2" : "mr-2"} p-1`}
            accessibilityRole="button"
            accessibilityLabel={t("categories.viewHistory")}
          >
            <MaterialCommunityIcons
              name="history"
              size={22}
              color="#90f087"
            />
          </TouchableOpacity>
        )}

        {/* Lock icon or chevron (right for LTR, left for RTL) */}
        {isLocked ? (
          <MaterialCommunityIcons name="lock" size={20} color="#EF4444" />
        ) : (
          <MaterialCommunityIcons
            name={direction.isRTL ? "chevron-left" : "chevron-right"}
            size={24}
            color="#2fedd1"
          />
        )}
      </View>

      {/* Inline session loading indicator */}
      {isStarting && (
        <View className="mt-3 flex-row items-center justify-center rounded-lg bg-brand-primary/10 py-2 px-3">
          <ActivityIndicator size="small" color={brandColors.primary} />
          <Text className="ml-2 text-xs font-medium text-brand-primary">
            {t("categories.startingSession")}
          </Text>
        </View>
      )}

      {/* Progress & Accuracy bars — always shown using flat API fields */}
      <View className="mt-3 gap-1.5">
        <ProgressBar
          label={t("categories.progressBar")}
          percent={progress}
          color={isLocked ? "#94A3B8" : getProgressColor(progress)}
          displayText={t("common.progressCount", {
            completed: attemptedQuestions,
            total: totalQuestions,
          })}
          textAlign={direction.textAlign}
          isRTL={direction.isRTL}
          isLocked={isLocked}
        />
        <ProgressBar
          label={t("categories.accuracyBar")}
          percent={accuracy ?? 0}
          color={isLocked ? "#94A3B8" : getAccuracyColor(accuracy ?? 0)}
          textAlign={direction.textAlign}
          isRTL={direction.isRTL}
          isLocked={isLocked}
        />
      </View>
    </TouchableOpacity>
  );
}

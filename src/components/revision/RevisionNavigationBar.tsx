import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { brandColors } from "@/config";

interface RevisionNavigationBarProps {
  canGoPrevious: boolean;
  canGoNext: boolean;
  isFinalQuestion: boolean;
  isLoading: boolean;
  onPrevious: () => void;
  onNext: () => void;
}

export function RevisionNavigationBar({
  canGoPrevious,
  canGoNext,
  isFinalQuestion,
  isLoading,
  onPrevious,
  onNext,
}: RevisionNavigationBarProps) {
  const { t } = useTranslation();

  return (
    <View className="mt-4 flex-row items-center justify-between gap-3 px-1">
      <TouchableOpacity
        onPress={onPrevious}
        disabled={!canGoPrevious || isLoading}
        className={`flex-1 flex-row items-center justify-center rounded-xl py-3 ${
          canGoPrevious && !isLoading
            ? "bg-gray-200 dark:bg-slate-700"
            : "bg-gray-100 dark:bg-slate-800"
        }`}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons
          name="chevron-left"
          size={20}
          color={canGoPrevious && !isLoading ? "#374151" : "#9CA3AF"}
        />
        <Text
          className={`ml-1 text-sm font-semibold ${
            canGoPrevious && !isLoading
              ? "text-gray-700 dark:text-gray-200"
              : "text-gray-400 dark:text-gray-600"
          }`}
        >
          {t("question.previous")}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={onNext}
        disabled={!canGoNext || isLoading}
        className={`flex-1 flex-row items-center justify-center rounded-xl py-3 ${
          canGoNext && !isLoading
            ? isFinalQuestion
              ? "bg-brand-primary"
              : "bg-brand-primary"
            : "bg-brand-primary/40"
        }`}
        activeOpacity={0.7}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <>
            <Text className="mr-1 text-sm font-semibold text-white">
              {isFinalQuestion ? t("question.finish") : t("question.next")}
            </Text>
            <MaterialCommunityIcons
              name={isFinalQuestion ? "check" : "chevron-right"}
              size={20}
              color="#FFFFFF"
            />
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

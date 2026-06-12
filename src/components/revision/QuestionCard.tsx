import { useState, useCallback } from "react";
import { View, Text, Image, TouchableOpacity, ActivityIndicator } from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getLocalizedText, getBilingualText, sortAssets } from "@/utils/content-utils";
import { useShowOriginalAndTranslationStore } from "@/store/app";
import { getAssetUrl } from "@/utils/asset-url";
import { flagQuestion, unflagQuestion } from "@/api/revision";
import { OptionList } from "./OptionList";
import { ExplanationPanel } from "./ExplanationPanel";
import { TipsPanel } from "./TipsPanel";
import { AssetRenderer } from "./ImageViewer";
import { brandColors } from "@/config";
import type { Question, Explanation, Tip } from "@/types/revision";
import type { AuthUserLanguageInfo } from "@/types/auth";

interface QuestionCardProps {
  question: Question;
  questionIndex: number;
  totalQuestions: number;
  selectedOptionIds: number[];
  isAnswered: boolean;
  correctOptionIds?: number[];
  explanation?: Explanation;
  tips: Tip[];
  showExplanation: boolean;
  showTips: boolean;
  isFlagged: boolean;
  canGoPrevious: boolean;
  canGoNext: boolean;
  isFinalQuestion: boolean;
  isLoading: boolean;
  contentLanguage: string;
  contentDirection: "ltr" | "rtl";
  userLanguages: AuthUserLanguageInfo[];
  onToggleOption: (optionId: number) => void;
  onNext: () => void;
  onPrevious: () => void;
  onToggleExplanation: () => void;
  onToggleTips: () => void;
  onFlagToggled: (isFlagged: boolean) => void;
  onLanguageChange: (code: string, direction: "ltr" | "rtl") => void;
}

export function QuestionCard({
  question,
  selectedOptionIds,
  isAnswered,
  correctOptionIds,
  explanation,
  tips,
  showExplanation,
  showTips,
  isFlagged,
  canGoPrevious,
  canGoNext,
  isFinalQuestion,
  isLoading,
  contentLanguage,
  contentDirection,
  userLanguages,
  onToggleOption,
  onNext,
  onPrevious,
  onToggleExplanation,
  onToggleTips,
  onFlagToggled,
  onLanguageChange,
}: QuestionCardProps) {
  const { t } = useTranslation();
  const isRTL = contentDirection === "rtl";
  const [isFlagging, setIsFlagging] = useState(false);

  const showOriginalAndTranslation = useShowOriginalAndTranslationStore(
    (s) => s.showOriginalAndTranslation,
  );

  const translatedQuestionText = getLocalizedText(
    question.text,
    question.translations,
    contentLanguage,
    ["question", "text", "body"],
  );

  const { primary: questionPrimary, secondary: questionSecondary } = getBilingualText(
    question.text,
    translatedQuestionText,
    contentLanguage,
    showOriginalAndTranslation,
  );

  const assets = sortAssets(question.assets);
  const fallbackImageUrl = getAssetUrl(question.imageUrl);

  // Lock options once the user has selected enough options (single or multi-correct)
  const optionsLocked =
    isAnswered ||
    !!(correctOptionIds && correctOptionIds.length > 0 && selectedOptionIds.length >= correctOptionIds.length);

  const handleFlagToggle = useCallback(async () => {
    if (isFlagging) return;
    setIsFlagging(true);
    try {
      const newFlagged = !isFlagged;
      const success = newFlagged
        ? await flagQuestion(question.id)
        : await unflagQuestion(question.id);
      if (success) {
        onFlagToggled(newFlagged);
      }
    } finally {
      setIsFlagging(false);
    }
  }, [isFlagged, isFlagging, question.id, onFlagToggled]);

  return (
    <View className="pb-4">
      {/* Question Assets (images/videos) — shown BEFORE question text */}
      {assets.length > 0 && <AssetRenderer assets={assets} />}
      {assets.length === 0 && fallbackImageUrl ? (
        <Image
          source={{ uri: fallbackImageUrl }}
          style={{ width: "100%", height: 200, borderRadius: 12, marginBottom: 12 }}
          resizeMode="cover"
        />
      ) : null}

      {/* Question Text */}
      <Text
        className="mb-1 text-base font-bold text-gray-900 dark:text-white"
        style={{
          textAlign: isRTL ? "right" : "left",
          writingDirection: contentDirection,
        }}
      >
        {questionPrimary}
      </Text>
      {questionSecondary && (
        <Text
          className="mb-1 text-sm italic text-gray-500 dark:text-gray-400"
          style={{
            textAlign: isRTL ? "right" : "left",
            writingDirection: contentDirection,
          }}
        >
          {questionSecondary}
        </Text>
      )}

      {/* Options */}
      <OptionList
        options={question.options}
        selectedOptionIds={selectedOptionIds}
        correctOptionIds={correctOptionIds}
        answerLocked={optionsLocked}
        onToggleOption={onToggleOption}
        contentLanguage={contentLanguage}
        contentDirection={contentDirection}
      />

      {/* Row 1: Explanation, Tips, Flag */}
      <View className="mt-4 flex-row items-center justify-center gap-2">
        {/* Explanation Toggle */}
        <TouchableOpacity
          onPress={onToggleExplanation}
          className={`flex-row items-center rounded-lg px-3 py-2 ${
            showExplanation
              ? "bg-brand-primary"
              : "bg-brand-primary/20"
          }`}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name="book-open-variant"
            size={18}
            color={showExplanation ? "#FFFFFF" : brandColors.primary}
          />
          <Text
            className={`ml-1 text-xs font-semibold ${
              showExplanation ? "text-white" : "text-brand-primary"
            }`}
          >
            {t("question.explanation")}
          </Text>
        </TouchableOpacity>

        {/* Tips Toggle */}
        {tips.length > 0 && (
          <TouchableOpacity
            onPress={onToggleTips}
            className={`flex-row items-center rounded-lg px-3 py-2 ${
              showTips
                ? "bg-amber-500"
                : "bg-amber-100 dark:bg-amber-900/30"
            }`}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons
              name="lightbulb-outline"
              size={18}
              color={showTips ? "#FFFFFF" : "#F59E0B"}
            />
            <Text
              className={`ml-1 text-xs font-semibold ${
                showTips
                  ? "text-white"
                  : "text-amber-600 dark:text-amber-400"
              }`}
            >
              {t("question.tips")}
            </Text>
          </TouchableOpacity>
        )}

        {/* Flag Toggle */}
        <TouchableOpacity
          onPress={handleFlagToggle}
          disabled={isFlagging}
          className={`flex-row items-center rounded-lg px-3 py-2 ${
            isFlagged
              ? "bg-red-500"
              : "bg-gray-200 dark:bg-slate-700"
          }`}
          activeOpacity={0.7}
        >
          {isFlagging ? (
            <ActivityIndicator size={18} color={isFlagged ? "#FFFFFF" : "#9CA3AF"} />
          ) : (
            <MaterialCommunityIcons
              name={isFlagged ? "flag" : "flag-outline"}
              size={18}
              color={isFlagged ? "#FFFFFF" : "#9CA3AF"}
            />
          )}
          <Text
            className={`ml-1 text-xs font-semibold ${
              isFlagged ? "text-white" : "text-gray-500 dark:text-gray-400"
            }`}
          >
            {isFlagged ? t("question.flagged") : t("question.flag")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Row 2: Prev / Next buttons */}
      <View className="mt-2 flex-row items-center justify-between">
        <TouchableOpacity
          onPress={onPrevious}
          disabled={!canGoPrevious || isLoading}
          className="flex-row items-center rounded-lg px-4 py-2.5"
          style={{
            backgroundColor: "#B45309",
            opacity: canGoPrevious && !isLoading ? 1 : 0.4,
          }}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name="chevron-left"
            size={22}
            color="#FFFFFF"
          />
          <Text className="ml-1 text-sm font-semibold text-white">
            {t("question.prev")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onNext}
          disabled={!canGoNext || isLoading}
          className="flex-row items-center rounded-lg px-4 py-2.5"
          style={{
            backgroundColor: canGoNext && !isLoading ? brandColors.primary : "rgba(27,107,74,0.4)",
          }}
          activeOpacity={0.7}
        >
          {isLoading ? (
            <ActivityIndicator size={16} color="#FFFFFF" />
          ) : (
            <>
              <Text className="text-sm font-semibold text-white">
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

      {/* Explanation Panel */}
      {showExplanation && explanation && (
        <ExplanationPanel
          explanation={explanation}
          contentLanguage={contentLanguage}
          contentDirection={contentDirection}
          userLanguages={userLanguages}
          onLanguageChange={onLanguageChange}
        />
      )}

      {/* Tips Panel */}
      {showTips && tips.length > 0 && (
        <TipsPanel
          tips={tips}
          contentLanguage={contentLanguage}
          contentDirection={contentDirection}
          userLanguages={userLanguages}
          onLanguageChange={onLanguageChange}
        />
      )}
    </View>
  );
}

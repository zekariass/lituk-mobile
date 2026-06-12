import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useFlaggedQuestionsStore } from "@/store/flagged-questions";
import { useLanguageStore } from "@/store/language";
import { useHomeLanguages } from "@/hooks/useHomeLanguages";
import { useContentDirection } from "@/hooks/useContentDirection";
import { LanguageSwitcher } from "@/components/language-switcher/LanguageSwitcher";
import { OptionList } from "./OptionList";
import { AssetRenderer } from "./ImageViewer";
import {
  getLocalizedText,
  getBilingualText,
  normalizeExplanationText,
  normalizeTipText,
  sortAssets,
} from "@/utils/content-utils";
import { useShowOriginalAndTranslationStore } from "@/store/app";
import { sanitizeHtml } from "@/utils/html-utils";
import { brandColors } from "@/config";
import type { FlaggedQuestionResponse } from "@/types/flagged-questions";
import type { LanguageInfo } from "@/types";

interface FlaggedQuestionAccordionProps {
  flaggedQuestion: FlaggedQuestionResponse;
  isExpanded: boolean;
  onToggle: () => void;
}

export function FlaggedQuestionAccordion({
  flaggedQuestion,
  isExpanded,
  onToggle,
}: FlaggedQuestionAccordionProps) {
  const { t } = useTranslation();
  const { question, userAttempt } = flaggedQuestion;
  const questionId = question.id;

  // Global language store
  const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
  const contentDirection = useLanguageStore((s) => s.contentDirection);
  const selectLanguage = useLanguageStore((s) => s.selectLanguage);

  // RTL direction utilities
  const dir = useContentDirection();

  // Bilingual setting
  const showOriginalAndTranslation = useShowOriginalAndTranslationStore(
    (s) => s.showOriginalAndTranslation,
  );

  // Languages for switcher
  const { languages } = useHomeLanguages();

  // Local state
  const [localLanguage, setLocalLanguage] = useState("");
  const [isRemoving, setIsRemoving] = useState(false);
  const [selectedOptionIds, setSelectedOptionIds] = useState<number[]>([]);
  const hasAutoShownRef = useRef(false);

  // Store selectors (individual for performance)
  const showExplanation = useFlaggedQuestionsStore((s) => s.showExplanation);
  const showTips = useFlaggedQuestionsStore((s) => s.showTips);
  const explanations = useFlaggedQuestionsStore((s) => s.explanations);
  const tips = useFlaggedQuestionsStore((s) => s.tips);
  const toggleShowExplanation = useFlaggedQuestionsStore(
    (s) => s.toggleShowExplanation,
  );
  const toggleShowTips = useFlaggedQuestionsStore((s) => s.toggleShowTips);
  const removeFlag = useFlaggedQuestionsStore((s) => s.removeFlag);
  const fetchExplanation = useFlaggedQuestionsStore(
    (s) => s.fetchExplanation,
  );
  const fetchTips = useFlaggedQuestionsStore((s) => s.fetchTips);

  // Derived
  const isRTL = contentDirection === "rtl";
  const correctOption = useMemo(
    () => question.options.find((opt) => opt.isCorrect),
    [question.options],
  );
  const isExplanationShown = showExplanation[questionId] ?? false;
  const isTipsShown = showTips[questionId] ?? false;
  const explanation = explanations[questionId];
  const questionTips = tips[questionId];
  const hasTips = questionTips === undefined || questionTips.length > 0;

  // Resolve the language code from the selected language ID
  const selectedLangCode = useMemo(() => {
    if (!selectedLanguageId || languages.length === 0) return "";
    const found = languages.find((l) => l.id === selectedLanguageId);
    return found?.code ?? "";
  }, [selectedLanguageId, languages]);

  // Sync local language with global
  useEffect(() => {
    setLocalLanguage(selectedLangCode || "");
  }, [selectedLangCode]);

  // Compute bilingual question text
  const translatedQuestionText = useMemo(() => {
    const original = question.question || question.text || "";
    if (!localLanguage || !question.translations) return original;
    return getLocalizedText(original, question.translations, localLanguage, [
      "question",
      "text",
    ]);
  }, [question, localLanguage]);

  const { primary: questionPrimary, secondary: questionSecondary } = getBilingualText(
    question.question || question.text || "",
    translatedQuestionText,
    localLanguage,
    showOriginalAndTranslation,
  );

  // Auto-show explanation & tips on first option selection
  useEffect(() => {
    if (selectedOptionIds.length > 0 && !hasAutoShownRef.current) {
      hasAutoShownRef.current = true;
      if (!showExplanation[questionId]) {
        toggleShowExplanation(questionId);
      }
      if (!showTips[questionId] && hasTips) {
        toggleShowTips(questionId);
      }
    }
  }, [selectedOptionIds.length, questionId, showExplanation, showTips, toggleShowExplanation, toggleShowTips, hasTips]);

  // Prefetch on expand
  useEffect(() => {
    if (isExpanded) {
      fetchExplanation(questionId);
      fetchTips(questionId);
    }
  }, [isExpanded, questionId, fetchExplanation, fetchTips]);

  // Ensure data when panels are shown but data missing
  useEffect(() => {
    if (isTipsShown && questionTips === undefined) {
      fetchTips(questionId);
    }
  }, [isTipsShown, questionTips, questionId, fetchTips]);

  useEffect(() => {
    if (isExplanationShown && !explanation) {
      fetchExplanation(questionId);
    }
  }, [isExplanationShown, explanation, questionId, fetchExplanation]);

  // Handlers
  const handleToggleOption = useCallback(
    (optionId: number) => {
      setSelectedOptionIds((prev) => {
        const set = new Set(prev);
        if (set.has(optionId)) set.delete(optionId);
        else set.add(optionId);
        return Array.from(set).sort((a, b) => a - b);
      });
    },
    [],
  );

  const handleUnflag = useCallback(async () => {
    if (isRemoving) return;
    setIsRemoving(true);
    try {
      await removeFlag(questionId);
    } catch {
      setIsRemoving(false);
      Alert.alert(
        t("common.errorTitle"),
        t("flagged.failedToUnflag"),
      );
    }
  }, [isRemoving, removeFlag, questionId, t]);

  const handleLanguageSelect = useCallback(
    (lang: LanguageInfo) => {
      setLocalLanguage(lang.code);
      selectLanguage(lang.id, lang.code, lang.direction);
    },
    [selectLanguage],
  );

  // Sort assets
  const sortedAssets = useMemo(() => sortAssets(question.assets), [question.assets]);

  // ── Status icon ──
  const statusIcon = useMemo(() => {
    if (userAttempt?.isCorrect === true) {
      return (
        <View className="mr-2 h-8 w-8 items-center justify-center rounded-full bg-green-500/20">
          <MaterialCommunityIcons
            name="check-circle"
            size={22}
            color="#22C55E"
          />
        </View>
      );
    }
    if (userAttempt?.isCorrect === false) {
      return (
        <View className="mr-2 h-8 w-8 items-center justify-center rounded-full bg-red-500/20">
          <MaterialCommunityIcons
            name="close-circle"
            size={22}
            color="#EF4444"
          />
        </View>
      );
    }
    return (
      <View className="mr-2 h-8 w-8 items-center justify-center rounded-full bg-gray-400/20">
        <MaterialCommunityIcons
          name="help-circle"
          size={22}
          color="#9CA3AF"
        />
      </View>
    );
  }, [userAttempt]);

  // ── Collapsed ──
  return (
    <View className="mb-3 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
      {/* Collapsed header */}
      <TouchableOpacity
        onPress={onToggle}
        activeOpacity={0.7}
        className="flex-row items-center px-4 py-3"
        style={{ flexDirection: isRTL ? "row-reverse" : "row" }}
      >
        {statusIcon}
        <View className="flex-1" style={{ marginRight: isRTL ? 0 : 8, marginLeft: isRTL ? 8 : 0 }}>
          <Text
            className="text-sm font-semibold text-gray-900 dark:text-white"
            numberOfLines={2}
            style={{
              textAlign: isRTL ? "right" : "left",
              writingDirection: contentDirection,
            }}
          >
            {questionPrimary}
          </Text>
          {questionSecondary && (
            <Text
              className="mt-0.5 text-xs italic text-gray-500 dark:text-gray-400"
              numberOfLines={2}
              style={{
                textAlign: isRTL ? "right" : "left",
                writingDirection: contentDirection,
              }}
            >
              {questionSecondary}
            </Text>
          )}
          <Text
            className="mt-0.5 text-xs text-gray-500 dark:text-gray-400"
            numberOfLines={1}
            style={{ textAlign: isRTL ? "right" : "left", writingDirection: contentDirection }}
          >
            {/* {question.categoryName} */}
          </Text>
        </View>
        <MaterialCommunityIcons
          name={isExpanded ? "chevron-up" : "chevron-down"}
          size={22}
          color={isExpanded ? brandColors.primary : "#9CA3AF"}
        />
      </TouchableOpacity>

      {/* ── Expanded content ── */}
      {isExpanded && (
        <View className="border-t border-slate-200 px-4 pb-4 pt-3 dark:border-slate-700">
          {/* Language Switcher */}
          {/* {languages.length > 0 && (
            <View className="mb-3">
              <LanguageSwitcher
                languages={languages}
                selectedLanguageId={selectedLanguageId}
                onSelectLanguage={handleLanguageSelect}
              />
            </View>
          )} */}

          {/* Assets */}
          {sortedAssets.length > 0 && (
            <View className="mb-3">
              {/* <Text className="mb-2 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                {t("flagged.assets")}
              </Text> */}
              <AssetRenderer assets={sortedAssets} />
            </View>
          )}

          {/* Full question text */}
          <Text
            className="mb-1 text-base font-bold text-gray-900 dark:text-white"
            style={{
              textAlign: isRTL ? "right" : "left",
              writingDirection: contentDirection,
            }}
          >
            {t("flagged.questionNumber", { id: question.id })}{" "}{questionPrimary}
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
            correctOptionIds={
              selectedOptionIds.length > 0
                ? question.options.filter((o) => o.isCorrect).map((o) => o.id)
                : undefined
            }
            answerLocked={selectedOptionIds.length > 0}
            onToggleOption={handleToggleOption}
            contentLanguage={localLanguage}
            contentDirection={contentDirection}
          />

          {/* Action buttons row */}
          <View className="mt-4 flex-row flex-wrap items-center gap-2">
            {/* Explanation toggle */}
            <TouchableOpacity
              onPress={() => toggleShowExplanation(questionId)}
              className={`flex-row items-center rounded-lg border px-3 py-2 ${
                isExplanationShown
                  ? "border-blue-500 bg-blue-500"
                  : "border-blue-300 bg-blue-50 dark:border-blue-700 dark:bg-blue-900/20"
              }`}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons
                name="book-open-variant"
                size={16}
                color={isExplanationShown ? "#FFFFFF" : "#3B82F6"}
              />
              <Text
                className={`ml-1 text-xs font-semibold ${
                  isExplanationShown
                    ? "text-white"
                    : "text-blue-600 dark:text-blue-400"
                }`}
              >
                {isExplanationShown
                  ? t("flagged.hideExplanation")
                  : t("flagged.explanation")}
              </Text>
            </TouchableOpacity>

            {/* Tips toggle (hidden if no tips) */}
            {hasTips && (
              <TouchableOpacity
                onPress={() => toggleShowTips(questionId)}
                className={`flex-row items-center rounded-lg border px-3 py-2 ${
                  isTipsShown
                    ? "border-amber-500 bg-amber-500"
                    : "border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-900/20"
                }`}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons
                  name="lightbulb-outline"
                  size={16}
                  color={isTipsShown ? "#FFFFFF" : "#F59E0B"}
                />
                <Text
                  className={`ml-1 text-xs font-semibold ${
                    isTipsShown
                      ? "text-white"
                      : "text-amber-600 dark:text-amber-400"
                  }`}
                >
                  {isTipsShown ? t("flagged.hideTips") : t("flagged.tips")}
                </Text>
              </TouchableOpacity>
            )}

            {/* Unflag */}
            <TouchableOpacity
              onPress={handleUnflag}
              disabled={isRemoving}
              className="flex-row items-center rounded-lg border border-red-400 bg-red-500 px-3 py-2"
              activeOpacity={0.7}
              style={{ opacity: isRemoving ? 0.6 : 1 }}
            >
              {isRemoving ? (
                <ActivityIndicator size={14} color="#FFFFFF" />
              ) : (
                <MaterialCommunityIcons
                  name="flag-off"
                  size={16}
                  color="#FFFFFF"
                />
              )}
              <Text className="ml-1 text-xs font-semibold text-white">
                {isRemoving ? t("flagged.removing") : t("flagged.unflag")}
              </Text>
            </TouchableOpacity>

            {/* Close */}
            <TouchableOpacity
              onPress={onToggle}
              className="flex-row items-center rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons
                name="close"
                size={16}
                color="#6B7280"
              />
              <Text className="ml-1 text-xs font-semibold text-gray-600 dark:text-gray-300">
                {t("flagged.close")}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Explanation panel */}
          {isExplanationShown && (
            <View className="mt-3 rounded-xl border border-blue-200/50 bg-blue-50/50 p-4 dark:border-blue-800/30 dark:bg-blue-900/10">
              <View className="mb-2 flex-row items-center">
                <MaterialCommunityIcons
                  name="book-open-variant"
                  size={16}
                  color="#3B82F6"
                />
                <Text className="ml-2 text-sm font-bold text-blue-600 dark:text-blue-400" style={{ writingDirection: contentDirection }}>
                  {t("flagged.explanation")}
                </Text>
              </View>
              {explanation ? (
                <>
                  {(() => {
                    const originalExplanation = explanation.text ?? "";
                    const translatedExplanation = normalizeExplanationText(explanation, localLanguage);
                    const { primary: explanationPrimary, secondary: explanationSecondary } = getBilingualText(
                      originalExplanation,
                      translatedExplanation,
                      localLanguage,
                      showOriginalAndTranslation,
                    );
                    return (
                      <>
                        <Text
                          className="text-sm leading-5 text-gray-800 dark:text-gray-200"
                          style={{
                            textAlign: "justify",
                            writingDirection: contentDirection,
                          }}
                        >
                          {sanitizeHtml(explanationPrimary)}
                        </Text>
                        {explanationSecondary && (
                          <Text
                            className="mt-2 text-xs italic leading-5 text-gray-500 dark:text-gray-400"
                            style={{
                              textAlign: "justify",
                              writingDirection: contentDirection,
                            }}
                          >
                            {sanitizeHtml(explanationSecondary)}
                          </Text>
                        )}
                      </>
                    );
                  })()}
                  {explanation.assets && sortAssets(explanation.assets).length > 0 && (
                    <View className="mt-3">
                      <AssetRenderer assets={sortAssets(explanation.assets)} />
                    </View>
                  )}
                </>
              ) : (
                <Text className="text-sm italic text-gray-500 dark:text-gray-400" style={{ writingDirection: contentDirection }}>
                  {t("flagged.loadingExplanation")}
                </Text>
              )}
            </View>
          )}

          {/* Tips panel */}
          {isTipsShown && (
            <View className="mt-3 rounded-xl border border-amber-200/50 bg-amber-50/50 p-4 dark:border-amber-800/30 dark:bg-amber-900/10">
              <View className="mb-2 flex-row items-center">
                <MaterialCommunityIcons
                  name="lightbulb-outline"
                  size={16}
                  color="#F59E0B"
                />
                <Text className="ml-2 text-sm font-bold text-amber-600 dark:text-amber-400" style={{ writingDirection: contentDirection }}>
                  {t("flagged.tips")}
                </Text>
              </View>
              {questionTips === undefined ? (
                <Text className="text-sm italic text-gray-500 dark:text-gray-400" style={{ writingDirection: contentDirection }}>
                  {t("flagged.loadingTips")}
                </Text>
              ) : questionTips.length === 0 ? (
                <Text className="text-sm italic text-gray-500 dark:text-gray-400" style={{ writingDirection: contentDirection }}>
                  {t("flagged.noTips")}
                </Text>
              ) : (
                questionTips.map((tip, idx) => {
                  const tipText = normalizeTipText(tip, localLanguage);
                  const tipAssets = sortAssets(tip.assets);
                  return (
                    <View
                      key={tip.id ?? idx}
                      className={
                        idx > 0
                          ? "mt-3 border-t border-amber-200/50 pt-3 dark:border-amber-700/20"
                          : ""
                      }
                    >
                      <Text className="mb-1 text-xs font-semibold text-amber-600 dark:text-amber-500" style={{ writingDirection: contentDirection }}>
                        {t("flagged.tipNumber", { number: idx + 1 })}
                      </Text>
                      {tipText ? (
                        <Text
                          className="text-sm leading-5 text-gray-800 dark:text-gray-200"
                          style={{
                            textAlign: "justify",
                            writingDirection: contentDirection,
                          }}
                        >
                          {sanitizeHtml(tipText)}
                        </Text>
                      ) : null}
                      {tipAssets.length > 0 && (
                        <View className="mt-2">
                          <AssetRenderer assets={tipAssets} />
                        </View>
                      )}
                    </View>
                  );
                })
              )}
            </View>
          )}

          {/* Bottom close button (shown if explanation or tips are visible) */}
          {(isExplanationShown || isTipsShown) && (
            <View className="mt-3 items-end">
              <TouchableOpacity
                onPress={onToggle}
                className="flex-row items-center rounded-lg border border-slate-300 bg-slate-100 px-4 py-2 dark:border-slate-600 dark:bg-slate-700"
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons
                  name="close"
                  size={16}
                  color="#6B7280"
                />
                <Text className="ml-1 text-xs font-semibold text-gray-600 dark:text-gray-300">
                  {t("flagged.close")}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

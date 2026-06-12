// import { useState, useEffect, useCallback, useRef } from "react";
// import {
//   View,
//   Text,
//   ScrollView,
//   TouchableOpacity,
//   ActivityIndicator,
// } from "react-native";
// import { useTranslation } from "react-i18next";
// import { useNavigation } from "@react-navigation/native";
// import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
// import { MaterialCommunityIcons } from "@expo/vector-icons";
// import { AppScreen } from "@/components/common";
// import { QuestionCard } from "@/components/revision";
// import { RevisionProgressBar } from "@/components/revision";
// import { LanguageSwitcher } from "@/components/language-switcher/LanguageSwitcher";
// import { useRevisionStore } from "@/store/revision";
// import { useAuthStore } from "@/store/auth";
// import { useLanguageStore } from "@/store/language";
// import { useContentDirection } from "@/hooks/useContentDirection";
// import { useHomeLanguages } from "@/hooks/useHomeLanguages";
// import { brandColors } from "@/config";
// import { queryClient } from "@/config";
// import { QUERY_KEYS } from "@/constants";
// import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
// import type { LanguageInfo } from "@/types";
// import type { AuthUserLanguageInfo } from "@/types/auth";

// type QuestionNavProp = NativeStackNavigationProp<
//   HomeStackParamList,
//   "QuestionScreen"
// >;

// export function QuestionScreen() {
//   const { t } = useTranslation();
//   const navigation = useNavigation<QuestionNavProp>();
//   const direction = useContentDirection();

//   // ── Auth guard ──────────────────────────────────────────────────────
//   const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

//   // ── Language ────────────────────────────────────────────────────────
//   const contentLanguage = useLanguageStore((s) => s.language);
//   const contentDirection = useLanguageStore((s) => s.contentDirection);

//   // ── Revision store ─────────────────────────────────────────────────
//   const {
//     currentSession,
//     questions,
//     currentIndex,
//     answers,
//     explanations,
//     tips,
//     viewedExplanation,
//     viewedTip,
//     questionStartTimes,
//     flaggedQuestions,
//     sessionPagination,
//     activeLicenceCategoryId,
//     activeCategoryId,
//     categoryName,
//     isLoading,
//     error,
//     setCurrentIndex,
//     loadAdjacentQuestions,
//     startQuestionTimer,
//     setQuestionElapsedSeconds,
//     submitAnswer,
//     fetchExplanation,
//     fetchTips,
//     prefetchQuestionContext,
//     markExplanationViewed,
//     markTipViewed,
//     setQuestionFlagged,
//     completeSession,
//     restartCurrentSession,
//     resetSession,
//   } = useRevisionStore();

//   // ── Local screen state ─────────────────────────────────────────────
//   const [localSelectedOptionIds, setLocalSelectedOptionIds] = useState<
//     Record<number, number>
//   >({});
//   const [explanationVisibility, setExplanationVisibility] = useState<
//     Record<number, boolean>
//   >({});
//   const [tipsVisibility, setTipsVisibility] = useState<
//     Record<number, boolean>
//   >({});
//   const [submitError, setSubmitError] = useState<string | null>(null);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   // Track which options the user got correct locally (before submit)
//   const [localCorrectMap, setLocalCorrectMap] = useState<
//     Record<number, { correctOptionId: number; isCorrect: boolean }>
//   >({});

//   // Language switcher data
//   const { languages } = useHomeLanguages();
//   const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
//   const selectLanguage = useLanguageStore((s) => s.selectLanguage);

//   const userLanguages: AuthUserLanguageInfo[] = [];

//   // ── Guards ─────────────────────────────────────────────────────────
//   const hasGuardedRef = useRef(false);
//   useEffect(() => {
//     if (hasGuardedRef.current) return;
//     if (!isAuthenticated) {
//       hasGuardedRef.current = true;
//       navigation.replace("SignInScreen");
//       return;
//     }
//     if (!currentSession) {
//       hasGuardedRef.current = true;
//       navigation.goBack();
//     }
//   }, [isAuthenticated, currentSession, navigation]);

//   // ── Derived values ─────────────────────────────────────────────────
//   const currentQuestion = questions[currentIndex] ?? null;
//   const currentQuestionId = currentQuestion?.id;
//   const currentAnswer = currentQuestionId
//     ? answers[currentQuestionId]
//     : undefined;
//   const isAnswered = Boolean(currentAnswer);
//   const selectedOptionId = currentQuestionId
//     ? (localSelectedOptionIds[currentQuestionId] ??
//         currentAnswer?.selectedOptionId)
//     : undefined;
//   const localCorrectInfo = currentQuestionId
//     ? localCorrectMap[currentQuestionId]
//     : undefined;
//   const isCorrectAnswer = currentAnswer?.isCorrect === true ||
//     localCorrectInfo?.isCorrect === true;
//   const correctOptionId = currentAnswer?.correctOptionId ??
//     localCorrectInfo?.correctOptionId;
//   const currentExplanation = currentQuestionId
//     ? explanations[currentQuestionId]
//     : undefined;
//   const currentTips = currentQuestionId
//     ? (tips[currentQuestionId] ?? [])
//     : [];
//   const showExplanation = currentQuestionId
//     ? (explanationVisibility[currentQuestionId] ?? false)
//     : false;
//   const showTips = currentQuestionId
//     ? (tipsVisibility[currentQuestionId] ?? false)
//     : false;
//   const progressPercent =
//     questions.length > 0
//       ? ((currentIndex + 1) / questions.length) * 100
//       : 0;
//   const canGoPrevious =
//     currentIndex > 0 || Boolean(sessionPagination?.hasPrevious);
//   const canGoNext = Boolean((selectedOptionIds?.length ?? 0) > 0 || currentAnswer);
//   const isFinalQuestion =
//     currentIndex === questions.length - 1 &&
//     !sessionPagination?.hasNext;
//   const currentIsFlagged = currentQuestionId
//     ? (flaggedQuestions[currentQuestionId] ??
//         currentQuestion?.isFlagged ??
//         false)
//     : false;

//   // ── Timer + prefetch on question change ────────────────────────────
//   useEffect(() => {
//     if (!currentQuestionId) return;
//     startQuestionTimer(currentQuestionId);
//     const nextId = questions[currentIndex + 1]?.id;
//     prefetchQuestionContext(
//       nextId ? [currentQuestionId, nextId] : [currentQuestionId],
//     );
//   }, [currentQuestionId]); // eslint-disable-line react-hooks/exhaustive-deps

//   // ── Handlers ───────────────────────────────────────────────────────

//   const handleSelectOption = useCallback(
//     async (optionId: number) => {
//       if (!currentQuestionId || !currentQuestion) return;
//       // If already correctly answered (either submitted or local), don't allow change
//       if (isCorrectAnswer) return;
//       // If already submitted to server, don't allow change
//       if (isAnswered) return;

//       setLocalSelectedOptionIds((prev) => ({
//         ...prev,
//         [currentQuestionId]: optionId,
//       }));

//       // Check if the selected option is correct from the option's isCorrect field
//       const selectedOption = currentQuestion.options.find(
//         (o) => o.id === optionId,
//       );
//       const correctOpt = currentQuestion.options.find((o) => o.isCorrect);
//       if (selectedOption && correctOpt) {
//         setLocalCorrectMap((prev) => ({
//           ...prev,
//           [currentQuestionId]: {
//             correctOptionId: correctOpt.id,
//             isCorrect: selectedOption.isCorrect === true,
//           },
//         }));
//       }

//       // Fetch explanation and tips
//       await Promise.all([
//         fetchExplanation(currentQuestionId),
//         fetchTips(currentQuestionId),
//       ]);
//       markExplanationViewed(currentQuestionId);
//       markTipViewed(currentQuestionId);
//       setExplanationVisibility((prev) => ({
//         ...prev,
//         [currentQuestionId]: true,
//       }));
//       setTipsVisibility((prev) => ({
//         ...prev,
//         [currentQuestionId]: true,
//       }));
//     },
//     [
//       isAnswered,
//       isCorrectAnswer,
//       currentQuestionId,
//       currentQuestion,
//       fetchExplanation,
//       fetchTips,
//       markExplanationViewed,
//       markTipViewed,
//     ],
//   );

//   const submitCurrentAnswer = useCallback(async (): Promise<boolean> => {
//     if (isAnswered) return true;
//     if (!selectedOptionId || !currentQuestionId || !currentSession) return false;

//     const elapsed = Math.max(
//       1,
//       Math.floor(
//         (Date.now() -
//           (questionStartTimes[currentQuestionId] ?? Date.now())) /
//           1000,
//       ),
//     );
//     setQuestionElapsedSeconds(currentQuestionId, elapsed);

//     try {
//       setIsSubmitting(true);
//       setSubmitError(null);
//       await submitAnswer(currentSession.id, {
//         questionId: currentQuestionId,
//         selectedOptionId,
//         timeTakenSeconds: elapsed,
//         viewedExplanation: viewedExplanation[currentQuestionId] ?? false,
//         viewedTip: viewedTip[currentQuestionId] ?? false,
//       });
//       return true;
//     } catch {
//       setSubmitError(t("question.failedToSubmit"));
//       return false;
//     } finally {
//       setIsSubmitting(false);
//     }
//   }, [
//     isAnswered,
//     selectedOptionId,
//     currentQuestionId,
//     currentSession,
//     questionStartTimes,
//     viewedExplanation,
//     viewedTip,
//     setQuestionElapsedSeconds,
//     submitAnswer,
//     t,
//   ]);

//   const handleComplete = useCallback(async () => {
//     if (!currentSession || !activeCategoryId || !activeLicenceCategoryId) {
//       navigation.goBack();
//       return;
//     }
//     try {
//       setIsSubmitting(true);
//       await completeSession(currentSession.id);
//       queryClient.invalidateQueries({
//         queryKey: [QUERY_KEYS.CATEGORIES],
//       });
//       navigation.replace("PracticeHistoryScreen", {
//         categoryId: activeCategoryId,
//         licenceCategoryId: activeLicenceCategoryId,
//       });
//     } catch {
//       setSubmitError(t("question.failedToComplete"));
//     } finally {
//       setIsSubmitting(false);
//     }
//   }, [
//     currentSession,
//     activeCategoryId,
//     activeLicenceCategoryId,
//     completeSession,
//     navigation,
//     t,
//   ]);

//   const handleNext = useCallback(async () => {
//     const submitted = await submitCurrentAnswer();
//     if (!submitted) return;

//     if (currentIndex < questions.length - 1) {
//       setCurrentIndex(currentIndex + 1);
//       return;
//     }

//     const loaded = await loadAdjacentQuestions("next");
//     if (loaded) {
//       const store = useRevisionStore.getState();
//       const currentQId = questions[currentIndex]?.id;
//       const newIdx = store.questions.findIndex((q) => q.id === currentQId);
//       if (newIdx >= 0 && newIdx < store.questions.length - 1) {
//         setCurrentIndex(newIdx + 1);
//       }
//       return;
//     }

//     await handleComplete();
//   }, [
//     submitCurrentAnswer,
//     currentIndex,
//     questions,
//     setCurrentIndex,
//     loadAdjacentQuestions,
//     handleComplete,
//   ]);

//   const handlePrevious = useCallback(async () => {
//     if (currentIndex > 0) {
//       setCurrentIndex(currentIndex - 1);
//       return;
//     }
//     const loaded = await loadAdjacentQuestions("previous");
//     if (loaded) {
//       const store = useRevisionStore.getState();
//       const currentQId = questions[currentIndex]?.id;
//       const newIdx = store.questions.findIndex((q) => q.id === currentQId);
//       if (newIdx > 0) {
//         setCurrentIndex(newIdx - 1);
//       }
//     }
//   }, [currentIndex, questions, setCurrentIndex, loadAdjacentQuestions]);

//   const handleRestartSession = useCallback(async () => {
//     try {
//       await restartCurrentSession();
//       setLocalSelectedOptionIds({});
//       setLocalCorrectMap({});
//       setExplanationVisibility({});
//       setTipsVisibility({});
//       setSubmitError(null);
//       queryClient.invalidateQueries({
//         queryKey: [QUERY_KEYS.CATEGORIES],
//       });
//     } catch {
//       setSubmitError(t("question.failedToRestart"));
//     }
//   }, [restartCurrentSession, t]);

//   const handleToggleExplanation = useCallback(() => {
//     if (!currentQuestionId) return;
//     const isVisible = explanationVisibility[currentQuestionId] ?? false;
//     setExplanationVisibility((prev) => ({
//       ...prev,
//       [currentQuestionId]: !isVisible,
//     }));
//     if (!isVisible) {
//       fetchExplanation(currentQuestionId);
//       markExplanationViewed(currentQuestionId);
//     }
//   }, [
//     currentQuestionId,
//     explanationVisibility,
//     fetchExplanation,
//     markExplanationViewed,
//   ]);

//   const handleToggleTips = useCallback(() => {
//     if (!currentQuestionId) return;
//     const isVisible = tipsVisibility[currentQuestionId] ?? false;
//     setTipsVisibility((prev) => ({
//       ...prev,
//       [currentQuestionId]: !isVisible,
//     }));
//     if (!isVisible) {
//       fetchTips(currentQuestionId);
//       markTipViewed(currentQuestionId);
//     }
//   }, [currentQuestionId, tipsVisibility, fetchTips, markTipViewed]);

//   const handleFlagToggled = useCallback(
//     (flagged: boolean) => {
//       if (!currentQuestionId) return;
//       setQuestionFlagged(currentQuestionId, flagged);
//     },
//     [currentQuestionId, setQuestionFlagged],
//   );

//   const handleLanguageChange = useCallback(
//     (code: string, dir: "ltr" | "rtl") => {
//       useLanguageStore.getState().selectLanguage(0, code, dir);
//     },
//     [],
//   );

//   // ── Render ─────────────────────────────────────────────────────────

//   if (!currentSession) return null;

//   return (
//     <AppScreen>
//       {/* Language Switcher */}
//       {languages.length > 1 && (
//         <View className="px-4 pb-2 pt-2">
//           <LanguageSwitcher
//             languages={languages}
//             selectedLanguageId={selectedLanguageId}
//             onSelectLanguage={(lang: LanguageInfo) => {
//               selectLanguage(lang.id, lang.code, lang.direction);
//             }}
//           />
//         </View>
//       )}

//       {/* Header */}
//       <View className="items-center justify-between px-4 pb-1 pt-1" style={{ flexDirection: direction.rowDirection }}>
//         <TouchableOpacity
//           onPress={() => navigation.goBack()}
//           hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
//           accessibilityRole="button"
//           accessibilityLabel={t("common.back")}
//           className="flex-row items-center"
//           style={{ flexDirection: direction.rowDirection }}
//         >
//           <MaterialCommunityIcons
//             name={direction.isRTL ? "chevron-right" : "chevron-left"}
//             size={28}
//             color={brandColors.primary}
//           />
//           <Text className="text-sm font-semibold text-brand-primary">
//             {t("common.back")}
//           </Text>
//         </TouchableOpacity>

//         <Text
//           className="flex-1 text-center text-base font-bold text-gray-900 dark:text-white"
//           numberOfLines={1}
//         >
//           {categoryName}
//         </Text>

//         <TouchableOpacity
//           onPress={handleRestartSession}
//           disabled={isLoading || isSubmitting}
//           activeOpacity={0.7}
//         >
//           <Text className="text-sm font-semibold text-brand-primary">
//             {t("question.restart")}
//           </Text>
//         </TouchableOpacity>
//       </View>

//       {/* Progress Bar */}
//       <RevisionProgressBar
//         progress={progressPercent}
//         currentIndex={currentIndex}
//         totalQuestions={questions.length}
//       />

//       {/* Content */}
//       <ScrollView
//         className="flex-1"
//         contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
//         showsVerticalScrollIndicator={false}
//         keyboardShouldPersistTaps="handled"
//       >
//         {/* Empty state */}
//         {questions.length === 0 && !isLoading && (
//           <View className="mt-20 items-center">
//             <MaterialCommunityIcons
//               name="help-circle-outline"
//               size={64}
//               color="#9CA3AF"
//             />
//             <Text className="mt-4 text-center text-base text-gray-500 dark:text-gray-400">
//               {t("question.noQuestions")}
//             </Text>
//           </View>
//         )}

//         {/* Question Card */}
//         {currentQuestion && (
//           <QuestionCard
//             question={currentQuestion}
//             questionIndex={currentIndex}
//             totalQuestions={questions.length}
//             selectedOptionId={selectedOptionId}
//             isAnswered={isAnswered}
//             isCorrectAnswer={isCorrectAnswer}
//             correctOptionId={correctOptionId}
//             explanation={currentExplanation}
//             tips={currentTips}
//             showExplanation={showExplanation}
//             showTips={showTips}
//             isFlagged={currentIsFlagged}
//             canGoPrevious={canGoPrevious}
//             canGoNext={canGoNext}
//             isFinalQuestion={isFinalQuestion}
//             isLoading={isSubmitting}
//             contentLanguage={contentLanguage}
//             contentDirection={contentDirection}
//             userLanguages={userLanguages}
//             onSelectOption={handleSelectOption}
//             onNext={handleNext}
//             onPrevious={handlePrevious}
//             onToggleExplanation={handleToggleExplanation}
//             onToggleTips={handleToggleTips}
//             onFlagToggled={handleFlagToggled}
//             onLanguageChange={handleLanguageChange}
//           />
//         )}
//       </ScrollView>

//       {/* Error banner */}
//       {(submitError || error) && (
//         <View className="absolute bottom-0 left-0 right-0 bg-red-500 px-4 py-3">
//           <Text className="text-center text-sm font-medium text-white">
//             {submitError ?? error}
//           </Text>
//         </View>
//       )}

//       {/* Loading overlay */}
//       {isLoading && (
//         <View className="absolute inset-0 items-center justify-center bg-black/20">
//           <ActivityIndicator size="large" color={brandColors.primary} />
//         </View>
//       )}
//     </AppScreen>
//   );
// }








import { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { AppScreen } from "@/components/common";
import { QuestionCard } from "@/components/revision";
import { RevisionProgressBar } from "@/components/revision";
import { LanguageSwitcher } from "@/components/language-switcher/LanguageSwitcher";

import { useRevisionStore } from "@/store/revision";
import { useAuthStore } from "@/store/auth";
import { useLanguageStore } from "@/store/language";

import { useContentDirection } from "@/hooks/useContentDirection";
import { useHomeLanguages } from "@/hooks/useHomeLanguages";

import { brandColors } from "@/config";
import { queryClient } from "@/config";
import { QUERY_KEYS } from "@/constants";

import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
import type { LanguageInfo } from "@/types";
import type { AuthUserLanguageInfo } from "@/types/auth";

type QuestionNavProp = NativeStackNavigationProp<
  HomeStackParamList,
  "QuestionScreen"
>;

type HeaderActionProps = {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

function HeaderAction({ icon, label, onPress, disabled }: HeaderActionProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`h-11 min-w-11 items-center justify-center rounded-2xl px-3 ${
        disabled ? "bg-white/10" : "bg-white/15"
      }`}
    >
      <MaterialCommunityIcons
        name={icon}
        size={20}
        color="white"
      />
      <Text className="mt-0.5 text-[10px] font-bold text-white/90">
        {label}
      </Text>
    </Pressable>
  );
}

type PracticeHeaderProps = {
  title?: string;
  currentIndex: number;
  totalQuestions: number;
  progressPercent: number;
  isRTL: boolean;
  onBack: () => void;
  onRestart: () => void;
  isRestartDisabled: boolean;
};

function PracticeHeader({
  title,
  currentIndex,
  totalQuestions,
  progressPercent,
  isRTL,
  onBack,
  onRestart,
  isRestartDisabled,
}: PracticeHeaderProps) {
  const { t } = useTranslation();
  const questionNumber = totalQuestions > 0 ? currentIndex + 1 : 0;

  return (
    <View
      className="overflow-hidden rounded-b-[32px] px-5 pb-5 pt-3"
      style={{
        backgroundColor: brandColors.primary,
        shadowColor: brandColors.primary,
        shadowOpacity: 0.22,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 8 },
        elevation: 5,
      }}
    >
      <View className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-black/10" />
      <View className="absolute -bottom-14 -left-10 h-36 w-36 rounded-full bg-black/10" />

      <View className="flex-row items-center justify-between">
        <HeaderAction
          icon={isRTL ? "chevron-right" : "chevron-left"}
          label={t("common.back")}
          onPress={onBack}
        />

        <View className="mx-3 flex-1 items-center">
          <Text className="text-xs font-bold uppercase tracking-[2px] text-white/80">
            {t("home.heroLabel")}
          </Text>
          <Text
            className="mt-1 text-center text-lg font-extrabold text-white"
            numberOfLines={1}
          >
            {title || t("question.practiceSession")}
          </Text>
        </View>

        <HeaderAction
          icon="restart"
          label={t("question.restart")}
          onPress={onRestart}
          disabled={isRestartDisabled}
        />
      </View>

      <View className="mt-5 rounded-3xl bg-gray-900/35 p-4">
        <View className="flex-row items-end justify-between">
          <View>
            <Text className="text-xs font-semibold uppercase tracking-wide text-white/80">
              {t("question.currentQuestion")}
            </Text>
            {/* <Text className="mt-1 text-3xl font-extrabold text-white">
              {questionNumber}
              <Text className="text-lg text-white/65"> / {totalQuestions}</Text>
            </Text> */}
          </View>

          {/* <View className="items-end">
            <Text className="text-xs font-semibold uppercase tracking-wide text-white/70">
              Progress
            </Text>
            <Text className="mt-1 text-2xl font-extrabold text-white">
              {Math.round(progressPercent)}%
            </Text>
          </View> */}
        </View>

        <View className="mt-4">
          <RevisionProgressBar
            progress={progressPercent}
            currentIndex={currentIndex}
            totalQuestions={totalQuestions}
          />
        </View>
      </View>

      
    </View>
  );
}

export function QuestionScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<QuestionNavProp>();
  const direction = useContentDirection();

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const contentLanguage = useLanguageStore((s) => s.language);
  const contentDirection = useLanguageStore((s) => s.contentDirection);

  const {
    currentSession,
    questions,
    currentIndex,
    answers,
    explanations,
    tips,
    viewedExplanation,
    viewedTip,
    questionStartTimes,
    flaggedQuestions,
    sessionPagination,
    activeLicenceCategoryId,
    activeCategoryId,
    categoryName,
    isLoading,
    error,
    setCurrentIndex,
    loadAdjacentQuestions,
    startQuestionTimer,
    setQuestionElapsedSeconds,
    submitAnswer,
    fetchExplanation,
    fetchTips,
    prefetchQuestionContext,
    markExplanationViewed,
    markTipViewed,
    setQuestionFlagged,
    completeSession,
    restartCurrentSession,
  } = useRevisionStore();

  const [localSelectedOptionIds, setLocalSelectedOptionIds] = useState<
    Record<number, number[]>
  >({});

  const [explanationVisibility, setExplanationVisibility] = useState<
    Record<number, boolean>
  >({});

  const [tipsVisibility, setTipsVisibility] = useState<Record<number, boolean>>(
    {},
  );

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { languages } = useHomeLanguages();
  const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
  const selectLanguage = useLanguageStore((s) => s.selectLanguage);

  const userLanguages: AuthUserLanguageInfo[] = [];

  const hasGuardedRef = useRef(false);

  useEffect(() => {
    if (hasGuardedRef.current) return;

    if (!isAuthenticated) {
      hasGuardedRef.current = true;
      navigation.replace("SignInScreen");
      return;
    }

    if (!currentSession) {
      hasGuardedRef.current = true;
      navigation.goBack();
    }
  }, [isAuthenticated, currentSession, navigation]);

  const currentQuestion = questions[currentIndex] ?? null;
  const currentQuestionId = currentQuestion?.id;

  const currentAnswer = currentQuestionId
    ? answers[currentQuestionId]
    : undefined;

  const isAnswered = Boolean(currentAnswer);

  const selectedOptionIds = currentQuestionId
    ? (localSelectedOptionIds[currentQuestionId] ??
        currentAnswer?.selectedOptionIds ?? [])
    : [];

  const correctOptionIds = currentQuestion
    ? currentQuestion.options
        .filter((o) => o.isCorrect)
        .map((o) => o.id)
        .sort((a, b) => a - b)
    : undefined;

  const isLocked = !!(
    correctOptionIds &&
    correctOptionIds.length > 0 &&
    selectedOptionIds.length >= correctOptionIds.length
  );

  const currentExplanation = currentQuestionId
    ? explanations[currentQuestionId]
    : undefined;

  const currentTips = currentQuestionId ? (tips[currentQuestionId] ?? []) : [];

  const showExplanation = currentQuestionId
    ? (explanationVisibility[currentQuestionId] ?? false)
    : false;

  const showTips = currentQuestionId
    ? (tipsVisibility[currentQuestionId] ?? false)
    : false;

  const progressPercent =
    questions.length > 0 ? ((currentIndex + 1) / questions.length) * 100 : 0;

  const canGoPrevious =
    currentIndex > 0 || Boolean(sessionPagination?.hasPrevious);

  const canGoNext = Boolean(currentAnswer || selectedOptionIds.length > 0);

  const isFinalQuestion =
    currentIndex === questions.length - 1 && !sessionPagination?.hasNext;

  const currentIsFlagged = currentQuestionId
    ? (flaggedQuestions[currentQuestionId] ??
        currentQuestion?.isFlagged ??
        false)
    : false;

  useEffect(() => {
    if (!currentQuestionId) return;

    startQuestionTimer(currentQuestionId);

    const nextId = questions[currentIndex + 1]?.id;

    prefetchQuestionContext(
      nextId ? [currentQuestionId, nextId] : [currentQuestionId],
    );
  }, [currentQuestionId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleToggleOption = useCallback(
    async (optionId: number) => {
      if (!currentQuestionId || !currentQuestion) return;
      if (isAnswered) return;
      if (isLocked) return;

      const correctIds = currentQuestion.options
        .filter((o) => o.isCorrect)
        .map((o) => o.id)
        .sort((a, b) => a - b);

      const current = localSelectedOptionIds[currentQuestionId] ?? [];
      const set = new Set(current);
      if (set.has(optionId)) {
        set.delete(optionId);
      } else {
        if (correctIds.length > 0 && current.length >= correctIds.length) return; // prevent adding beyond correct count
        set.add(optionId);
      }
      const nextSelected = Array.from(set).sort((a, b) => a - b);
      setLocalSelectedOptionIds((prev) => ({
        ...prev,
        [currentQuestionId]: nextSelected,
      }));

      if (correctIds.length > 0 && nextSelected.length >= correctIds.length) {
        await Promise.all([
          fetchExplanation(currentQuestionId),
          fetchTips(currentQuestionId),
        ]);

        markExplanationViewed(currentQuestionId);
        markTipViewed(currentQuestionId);

        setExplanationVisibility((prev) => ({
          ...prev,
          [currentQuestionId]: true,
        }));

        setTipsVisibility((prev) => ({
          ...prev,
          [currentQuestionId]: true,
        }));
      }
    },
    [
      isAnswered,
      isLocked,
      currentQuestionId,
      currentQuestion,
      localSelectedOptionIds,
      fetchExplanation,
      fetchTips,
      markExplanationViewed,
      markTipViewed,
    ],
  );

  const submitCurrentAnswer = useCallback(async (): Promise<boolean> => {
    if (isAnswered) return true;
    if (!currentQuestionId || !currentSession) return false;
    const toSubmit = selectedOptionIds ?? [];
    if (toSubmit.length === 0) return false;

    const elapsed = Math.max(
      1,
      Math.floor(
        (Date.now() -
          (questionStartTimes[currentQuestionId] ?? Date.now())) /
          1000,
      ),
    );

    setQuestionElapsedSeconds(currentQuestionId, elapsed);

    try {
      setIsSubmitting(true);
      setSubmitError(null);

      await submitAnswer(currentSession.id, {
        questionId: currentQuestionId,
        selectedOptionIds: Array.from(new Set(toSubmit)).sort((a, b) => a - b),
        timeTakenSeconds: elapsed,
        viewedExplanation: viewedExplanation[currentQuestionId] ?? false,
        viewedTip: viewedTip[currentQuestionId] ?? false,
      });

      return true;
    } catch {
      setSubmitError(t("question.failedToSubmit"));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [
    isAnswered,
    selectedOptionIds,
    currentQuestionId,
    currentSession,
    questionStartTimes,
    viewedExplanation,
    viewedTip,
    setQuestionElapsedSeconds,
    submitAnswer,
    t,
  ]);

  const handleComplete = useCallback(async () => {
    if (!currentSession || !activeCategoryId || !activeLicenceCategoryId) {
      navigation.goBack();
      return;
    }

    try {
      setIsSubmitting(true);

      await completeSession(currentSession.id);

      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.CATEGORIES],
      });

      navigation.replace("PracticeHistoryScreen", {
        categoryId: activeCategoryId,
        licenceCategoryId: activeLicenceCategoryId,
      });
    } catch {
      setSubmitError(t("question.failedToComplete"));
    } finally {
      setIsSubmitting(false);
    }
  }, [
    currentSession,
    activeCategoryId,
    activeLicenceCategoryId,
    completeSession,
    navigation,
    t,
  ]);

  const handleNext = useCallback(async () => {
    const submitted = await submitCurrentAnswer();

    if (!submitted) return;

    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      return;
    }

    const loaded = await loadAdjacentQuestions("next");

    if (loaded) {
      const store = useRevisionStore.getState();
      const currentQId = questions[currentIndex]?.id;
      const newIdx = store.questions.findIndex((q) => q.id === currentQId);

      if (newIdx >= 0 && newIdx < store.questions.length - 1) {
        setCurrentIndex(newIdx + 1);
      }

      return;
    }

    await handleComplete();
  }, [
    submitCurrentAnswer,
    currentIndex,
    questions,
    setCurrentIndex,
    loadAdjacentQuestions,
    handleComplete,
  ]);

  const handlePrevious = useCallback(async () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      return;
    }

    const loaded = await loadAdjacentQuestions("previous");

    if (loaded) {
      const store = useRevisionStore.getState();
      const currentQId = questions[currentIndex]?.id;
      const newIdx = store.questions.findIndex((q) => q.id === currentQId);

      if (newIdx > 0) {
        setCurrentIndex(newIdx - 1);
      }
    }
  }, [currentIndex, questions, setCurrentIndex, loadAdjacentQuestions]);

  const handleRestartSession = useCallback(async () => {
    try {
      await restartCurrentSession();

      setLocalSelectedOptionIds({});
      setExplanationVisibility({});
      setTipsVisibility({});
      setSubmitError(null);

      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.CATEGORIES],
      });
    } catch {
      setSubmitError(t("question.failedToRestart"));
    }
  }, [restartCurrentSession, t]);

  const handleToggleExplanation = useCallback(() => {
    if (!currentQuestionId) return;

    const isVisible = explanationVisibility[currentQuestionId] ?? false;

    setExplanationVisibility((prev) => ({
      ...prev,
      [currentQuestionId]: !isVisible,
    }));

    if (!isVisible) {
      fetchExplanation(currentQuestionId);
      markExplanationViewed(currentQuestionId);
    }
  }, [
    currentQuestionId,
    explanationVisibility,
    fetchExplanation,
    markExplanationViewed,
  ]);

  const handleToggleTips = useCallback(() => {
    if (!currentQuestionId) return;

    const isVisible = tipsVisibility[currentQuestionId] ?? false;

    setTipsVisibility((prev) => ({
      ...prev,
      [currentQuestionId]: !isVisible,
    }));

    if (!isVisible) {
      fetchTips(currentQuestionId);
      markTipViewed(currentQuestionId);
    }
  }, [currentQuestionId, tipsVisibility, fetchTips, markTipViewed]);

  const handleFlagToggled = useCallback(
    (flagged: boolean) => {
      if (!currentQuestionId) return;

      setQuestionFlagged(currentQuestionId, flagged);
    },
    [currentQuestionId, setQuestionFlagged],
  );

  const handleLanguageChange = useCallback((code: string, dir: "ltr" | "rtl") => {
    useLanguageStore.getState().selectLanguage(0, code, dir);
  }, []);

  if (!currentSession) return null;

  return (
    <AppScreen edges={["top", "left", "right"]}>
      <View className="flex-1 bg-gray-50 dark:bg-black">
        {/* Fixed top header */}
        <PracticeHeader
          title={categoryName}
          currentIndex={currentIndex}
          totalQuestions={questions.length}
          progressPercent={progressPercent}
          isRTL={direction.isRTL}
          onBack={() => navigation.goBack()}
          onRestart={handleRestartSession}
          isRestartDisabled={isLoading || isSubmitting}
        />

        {/* Fixed language switcher */}
        {languages.length > 1 && (
          <View className="px-1 pb-3 pt-4">
            <LanguageSwitcher
                languages={languages}
                selectedLanguageId={selectedLanguageId}
                onSelectLanguage={(lang: LanguageInfo) => {
                  selectLanguage(lang.id, lang.code, lang.direction);
                }}
              />
          </View>
        )}

        {/* Scrollable question content */}
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 28 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          style={{ direction: direction.isRTL ? "rtl" : "ltr" }}
        >
          {questions.length === 0 && !isLoading && (
            <View className="mt-20 items-center rounded-[28px] bg-white p-8 dark:bg-gray-900">
              <View className="h-20 w-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                <MaterialCommunityIcons
                  name="help-circle-outline"
                  size={48}
                  color="#9CA3AF"
                />
              </View>

              <Text className="mt-5 text-center text-lg font-extrabold text-gray-950 dark:text-white">
                {t("question.noQuestionsTitle")}
              </Text>

              <Text className="mt-2 text-center text-sm leading-6 text-gray-500 dark:text-gray-400">
                {t("question.noQuestions")}
              </Text>
            </View>
          )}

          {currentQuestion && (
            <View className="pt-2">
              <QuestionCard
                question={currentQuestion}
                questionIndex={currentIndex}
                totalQuestions={questions.length}
                selectedOptionIds={selectedOptionIds}
                isAnswered={isAnswered}
                correctOptionIds={correctOptionIds}
                explanation={currentExplanation}
                tips={currentTips}
                showExplanation={showExplanation}
                showTips={showTips}
                isFlagged={currentIsFlagged}
                canGoPrevious={canGoPrevious}
                canGoNext={canGoNext}
                isFinalQuestion={isFinalQuestion}
                isLoading={isSubmitting}
                contentLanguage={contentLanguage}
                contentDirection={contentDirection}
                userLanguages={userLanguages}
                onToggleOption={handleToggleOption}
                onNext={handleNext}
                onPrevious={handlePrevious}
                onToggleExplanation={handleToggleExplanation}
                onToggleTips={handleToggleTips}
                onFlagToggled={handleFlagToggled}
                onLanguageChange={handleLanguageChange}
              />
            </View>
          )}
        </ScrollView>
      </View>

      {(submitError || error) && (
        <View className="absolute bottom-0 left-0 right-0 bg-red-500 px-4 py-3">
          <Text className="text-center text-sm font-medium text-white">
            {submitError ?? error}
          </Text>
        </View>
      )}

      {isLoading && (
        <View className="absolute inset-0 items-center justify-center bg-black/20">
          <View className="rounded-3xl bg-white p-5 dark:bg-gray-900">
            <ActivityIndicator size="large" color={brandColors.primary} />
            <Text className="mt-3 text-sm font-semibold text-gray-600 dark:text-gray-300">
              {t("question.loadingPractice")}
            </Text>
          </View>
        </View>
      )}
    </AppScreen>
  );
}
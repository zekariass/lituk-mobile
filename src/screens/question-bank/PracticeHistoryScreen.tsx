// import { useState, useEffect, useCallback, useRef, useMemo } from "react";
// import {
//   View,
//   Text,
//   ScrollView,
//   TouchableOpacity,
//   ActivityIndicator,
//   Dimensions,
// } from "react-native";
// import { LinearGradient } from "expo-linear-gradient";
// import { useResolvedTheme } from "@/hooks/useResolvedTheme";
// import { useTranslation } from "react-i18next";
// import { useNavigation, useRoute } from "@react-navigation/native";
// import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
// import type { RouteProp } from "@react-navigation/native";
// import { MaterialCommunityIcons } from "@expo/vector-icons";
// import { AppScreen, EmptyState } from "@/components/common";
// import { OptionList, AssetRenderer, SessionSummaryChart } from "@/components/revision";
// import { LanguageSwitcher } from "@/components/language-switcher/LanguageSwitcher";
// import { useRevisionStore } from "@/store/revision";
// import { useAuthStore } from "@/store/auth";
// import { useLanguageStore } from "@/store/language";
// import { useContentDirection } from "@/hooks/useContentDirection";
// import { useHomeLanguages } from "@/hooks/useHomeLanguages";
// import { useCategories } from "@/hooks/useCategories";
// import { getLocalizedText } from "@/utils/content-utils";
// import { brandColors, queryClient } from "@/config";
// import { QUERY_KEYS } from "@/constants";
// import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
// import type { Question } from "@/types/revision";
// import type { LanguageInfo } from "@/types";

// const { width: SCREEN_WIDTH } = Dimensions.get("window");

// type HistoryNavProp = NativeStackNavigationProp<
//   HomeStackParamList,
//   "PracticeHistoryScreen"
// >;
// type HistoryRouteProp = RouteProp<HomeStackParamList, "PracticeHistoryScreen">;

// export function PracticeHistoryScreen() {
//   const { t } = useTranslation();
//   const navigation = useNavigation<HistoryNavProp>();
//   const route = useRoute<HistoryRouteProp>();
//   const direction = useContentDirection();

//   const { categoryId, licenceCategoryId } = route.params;

//   // ── Auth ────────────────────────────────────────────────────────────
//   const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

//   // ── Language ────────────────────────────────────────────────────────
//   const contentLanguage = useLanguageStore((s) => s.language);
//   const contentDirection = useLanguageStore((s) => s.contentDirection);
//   const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
//   const selectLanguage = useLanguageStore((s) => s.selectLanguage);
//   const isRTL = contentDirection === "rtl";

//   const { languages } = useHomeLanguages();
//   const { isDark } = useResolvedTheme();

//   // ── Categories (to find category + completedSessionIds) ─────────────
//   const { data: categories = [] } = useCategories(licenceCategoryId);

//   const selectedCategory = useMemo(
//     () => categories.find((c) => c.id === categoryId) ?? null,
//     [categories, categoryId],
//   );

//   const completedSessionIds = useMemo(
//     () => [...(selectedCategory?.completedSessionIds ?? [])],
//     [selectedCategory],
//   );

//   // ── Revision store ─────────────────────────────────────────────────
//   const {
//     selectedSessionId,
//     selectedSessionSummary,
//     selectedSessionQuestions,
//     selectedSessionPagination,
//     categoryName,
//     isLoading,
//     error,
//     openCompletedSession,
//     loadCompletedSessionPage,
//     initializeSession,
//   } = useRevisionStore();

//   // ── Local screen state ──────────────────────────────────────────────
//   const [expandedQuestionId, setExpandedQuestionId] = useState<number | null>(null);
//   const [isStarting, setIsStarting] = useState(false);
//   const [startError, setStartError] = useState<string | null>(null);

//   // ── Guards ──────────────────────────────────────────────────────────
//   const hasGuardedRef = useRef(false);

//   useEffect(() => {
//     if (hasGuardedRef.current) return;
//     if (!isAuthenticated) {
//       hasGuardedRef.current = true;
//       navigation.replace("SignInScreen");
//       return;
//     }
//     if (!categoryId) {
//       hasGuardedRef.current = true;
//       navigation.goBack();
//     }
//   }, [isAuthenticated, categoryId, navigation]);

//   // ── Always open latest completed session on mount ──────────────────
//   const hasAutoOpened = useRef(false);
//   useEffect(() => {
//     if (completedSessionIds.length > 0 && !hasAutoOpened.current) {
//       hasAutoOpened.current = true;
//       openCompletedSession(completedSessionIds[0]);
//     }
//   }, [completedSessionIds.length]); // eslint-disable-line react-hooks/exhaustive-deps

//   // ── Handlers ────────────────────────────────────────────────────────

//   const handleBack = useCallback(() => {
//     navigation.navigate("Categories", { licenceCategoryId });
//   }, [navigation, licenceCategoryId]);

//   const handleSessionTabPress = useCallback(
//     (sessionId: string) => {
//       openCompletedSession(sessionId);
//       setExpandedQuestionId(null);
//     },
//     [openCompletedSession],
//   );

//   const handleStartAgain = useCallback(async () => {
//     try {
//       setIsStarting(true);
//       setStartError(null);
//       await initializeSession({
//         categoryId,
//         licenceCategoryId,
//         restart: true,
//       });
//       queryClient.invalidateQueries({
//         queryKey: [QUERY_KEYS.CATEGORIES],
//       });
//       navigation.replace("QuestionScreen");
//     } catch {
//       setStartError(t("history.failedToStart"));
//     } finally {
//       setIsStarting(false);
//     }
//   }, [categoryId, licenceCategoryId, initializeSession, navigation, t]);

//   const toggleQuestion = useCallback((questionId: number) => {
//     setExpandedQuestionId((prev) => (prev === questionId ? null : questionId));
//   }, []);

//   const handleLanguageSelect = useCallback(
//     (lang: LanguageInfo) => {
//       selectLanguage(lang.id, lang.code, lang.direction);
//     },
//     [selectLanguage],
//   );

//   const handlePreviousPage = useCallback(() => {
//     loadCompletedSessionPage("previous");
//   }, [loadCompletedSessionPage]);

//   const handleNextPage = useCallback(() => {
//     loadCompletedSessionPage("next");
//   }, [loadCompletedSessionPage]);

//   // ── Helpers ─────────────────────────────────────────────────────────

//   const resolveAttempt = (question: Question) =>
//     question.currentSessionAttempt ?? (question as any).attempt;

//   const displayName = selectedCategory?.name ?? (categoryName || t("history.title"));

//   // ── Main render ─────────────────────────────────────────────────────

//   return (
//     <AppScreen>
//       {/* ── Sticky Header ─────────────────────────────────────────── */}
//       <View className="px-4 pb-2 pt-3">
//         <View
//           style={{ flexDirection: direction.rowDirection }}
//           className="items-center justify-between"
//         >
//           {/* Back button */}
//           <TouchableOpacity
//             onPress={handleBack}
//             className="flex-row items-center rounded-lg bg-gray-100 px-3 py-2 dark:bg-slate-800"
//             activeOpacity={0.7}
//           >
//             <MaterialCommunityIcons
//               name={isRTL ? "chevron-right" : "chevron-left"}
//               size={18}
//               color="#6B7280"
//             />
//             <Text className="text-xs font-medium text-gray-600 dark:text-gray-300">
//               {t("history.backToCategories")}
//             </Text>
//           </TouchableOpacity>

//           {/* Title + subtitle (center) */}
//           <View className="mx-2 flex-1 items-center">
//             <Text
//               className="text-base font-bold text-gray-900 dark:text-white"
//               numberOfLines={1}
//               style={{ textAlign: "center" }}
//             >
//               {displayName}
//             </Text>
//             <Text
//               className="text-[10px] text-gray-500 dark:text-gray-400"
//               style={{ textAlign: "center" }}
//             >
//               {t("history.sessionHistory")}
//             </Text>
//           </View>

//           {/* Start Again */}
//           <TouchableOpacity
//             onPress={handleStartAgain}
//             disabled={isStarting || isLoading}
//             className="flex-row items-center rounded-lg bg-brand-primary px-3 py-2"
//             activeOpacity={0.7}
//           >
//             {isStarting ? (
//               <ActivityIndicator size="small" color="#FFFFFF" />
//             ) : (
//               <>
//                 <MaterialCommunityIcons
//                   name="restart"
//                   size={16}
//                   color="#FFFFFF"
//                   style={{ marginRight: 4 }}
//                 />
//                 <Text className="text-xs font-semibold text-white">
//                   {t("history.startAgain")}
//                 </Text>
//               </>
//             )}
//           </TouchableOpacity>
//         </View>

//         {/* Start error banner */}
//         {startError && (
//           <View className="mt-2 flex-row items-center rounded-lg bg-red-50 p-2.5 dark:bg-red-900/20">
//             <MaterialCommunityIcons name="alert-circle" size={16} color="#EF4444" />
//             <Text className="ml-2 flex-1 text-xs text-red-600 dark:text-red-400">
//               {startError}
//             </Text>
//           </View>
//         )}
//       </View>

//       {/* ── Sticky Language Switcher ──────────────────────────────── */}
//       {languages.length > 0 && (
//         <View className="px-4 pt-1 pb-2">
//           <LanguageSwitcher
//             languages={languages}
//             selectedLanguageId={selectedLanguageId}
//             onSelectLanguage={handleLanguageSelect}
//           />
//         </View>
//       )}

//       <ScrollView
//         className="flex-1"
//         contentContainerStyle={{ paddingBottom: 32 }}
//         showsVerticalScrollIndicator={false}
//       >
//         {/* ── Empty state ────────────────────────────────────────── */}
//         {completedSessionIds.length === 0 && !isLoading && (
//           <View className="flex-1 items-center justify-center px-6 py-16">
//             <EmptyState
//               icon="📝"
//               title={t("history.noCompletedSessions")}
//               message={t("history.noCompletedSessionsMessage")}
//             />
//             <TouchableOpacity
//               onPress={handleStartAgain}
//               disabled={isStarting}
//               className="mt-6 rounded-xl bg-brand-primary px-8 py-3"
//               activeOpacity={0.7}
//             >
//               <Text className="text-base font-semibold text-white">
//                 {t("history.startAgain")}
//               </Text>
//             </TouchableOpacity>
//           </View>
//         )}

//         {/* ── Session content ────────────────────────────────────── */}
//         {completedSessionIds.length > 0 && (
//           <>
//             {/* Session Tabs */}
//             <View className="mt-2">
//               <ScrollView
//                 horizontal
//                 showsHorizontalScrollIndicator={false}
//                 contentContainerStyle={{
//                   paddingHorizontal: 16,
//                   gap: 8,
//                   paddingVertical: 8,
//                 }}
//               >
//                 {completedSessionIds.map((sessionId, idx) => {
//                   const isActive = sessionId === selectedSessionId;
//                   return (
//                     <TouchableOpacity
//                       key={sessionId}
//                       onPress={() => handleSessionTabPress(sessionId)}
//                       className={`rounded-lg border px-4 py-2 ${
//                         isActive
//                           ? "border-brand-primary bg-brand-primary"
//                           : "border-gray-300 bg-gray-100 dark:border-slate-600 dark:bg-slate-800"
//                       }`}
//                       activeOpacity={0.7}
//                     >
//                       <Text
//                         className={`text-xs font-semibold ${
//                           isActive
//                             ? "text-white"
//                             : "text-gray-700 dark:text-gray-300"
//                         }`}
//                       >
//                         {idx === 0
//                           ? t("history.latest")
//                           : `${t("history.attempt")} ${completedSessionIds.length - idx}`}
//                       </Text>
//                     </TouchableOpacity>
//                   );
//                 })}
//               </ScrollView>
//             </View>

//             {/* Summary Card */}
//             <LinearGradient
//               colors={isDark ? ["#451A03", "#78350F"] : ["#FFEDD5", "#FFFBEB"]}
//               start={{ x: 0, y: 0 }}
//               end={{ x: 1, y: 1 }}
//               className="mx-4 mt-2 rounded-2xl p-4"
//             >
//               {/* Summary legend */}
//               {selectedSessionSummary && (
//                 <View className="mb-3 flex-row items-center justify-center gap-6">
//                   <View className="flex-row items-center">
//                     <View className="mr-1.5 h-3 w-3 rounded-full bg-green-500" />
//                     <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300">
//                       {t("history.correct")}{" "}
//                       {selectedSessionSummary.correctlyAnswered}
//                     </Text>
//                   </View>
//                   <View className="flex-row items-center">
//                     <View className="mr-1.5 h-3 w-3 rounded-full bg-rose-500" />
//                     <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300">
//                       {t("history.incorrect")}{" "}
//                       {selectedSessionSummary.incorrectlyAnswered}
//                     </Text>
//                   </View>
//                 </View>
//               )}

//               {/* Donut chart */}
//               <SessionSummaryChart
//                 correct={selectedSessionSummary?.correctlyAnswered ?? 0}
//                 incorrect={selectedSessionSummary?.incorrectlyAnswered ?? 0}
//               />
//             </LinearGradient>

//             {/* Questions Accordion */}
//             {isLoading && selectedSessionQuestions.length === 0 ? (
//               <View className="items-center justify-center py-12">
//                 <ActivityIndicator size="large" color={brandColors.primary} />
//               </View>
//             ) : (
//               <View className="mt-2 px-4">
//                 {selectedSessionQuestions.map((question, index) => {
//                   const isExpanded = expandedQuestionId === question.id;
//                   const attempt = resolveAttempt(question);
//                   const isCorrect = Boolean(attempt?.isCorrect);
//                   const hasAttempt = attempt != null;
//                   const questionText = getLocalizedText(
//                     question.text,
//                     question.translations,
//                     contentLanguage,
//                     ["question", "text", "body"],
//                   );
//                   const correctOptionId = question.options.find(
//                     (o) => o.isCorrect,
//                   )?.id;
//                   const questionAssets = question.assets ?? [];

//                   return (
//                     <View key={question.id} className="mb-2">
//                       {/* Collapsed row */}
//                       <TouchableOpacity
//                         onPress={() => toggleQuestion(question.id)}
//                         activeOpacity={0.7}
//                         style={{
//                           backgroundColor: isExpanded
//                             ? "rgba(0, 251, 255, 0.2)"
//                             : hasAttempt
//                               ? isCorrect
//                                 ? "rgba(34,197,94,0.08)"
//                                 : "rgba(239,68,68,0.08)"
//                               : undefined,
//                         }}
//                         className={`rounded-xl border px-3 py-3 ${
//                           isExpanded
//                             ? "border-blue-400 dark:border-white-500/60"
//                             : hasAttempt
//                               ? isCorrect
//                                 ? "border-green-200 dark:border-green-800/40"
//                                 : "border-red-200 dark:border-red-800/40"
//                               : "border-gray-200 dark:border-slate-700"
//                         }`}
//                       >
//                         <View
//                           style={{ flexDirection: isRTL ? "row-reverse" : "row" }}
//                           className="items-center"
//                         >
//                           {/* Q number badge */}
//                           <Text
//                             style={{
//                               color: isExpanded
//                                 ? "#fcfcfc"
//                                 : hasAttempt
//                                   ? isCorrect
//                                     ? "#16A34A"
//                                     : "#DC2626"
//                                   : "#6B7280",
//                               fontWeight: "800",
//                               fontSize: Math.round(16 * (SCREEN_WIDTH >= 768 ? 1.3 : 1)),
//                               width: 32,
//                             }}
//                           >
//                             Q{index + 1}
//                           </Text>

//                           {/* Question text */}
//                           <Text
//                             className="mx-2 flex-1 text-sm text-gray-800 dark:text-gray-200"
//                             numberOfLines={isExpanded ? undefined : 2}
//                             style={{
//                               textAlign: isRTL ? "right" : "left",
//                               writingDirection: contentDirection,
//                               fontWeight: "600",
//                               color: isExpanded
//                                 ? "#fdfdfd"
//                                 : hasAttempt
//                                   ? isCorrect
//                                     ? "#15803D"
//                                     : "#B91C1C"
//                                   : undefined,
//                             }}
//                           >
//                             {questionText}
//                           </Text>

//                           {/* Chevron */}
//                           <MaterialCommunityIcons
//                             name={isExpanded ? "chevron-up" : "chevron-down"}
//                             size={20}
//                             color="#b9c2d1"
//                           />
//                         </View>

//                         {/* Expanded content */}
//                         {isExpanded && (
//                           <View className="mt-3 border-t border-gray-200 pt-3 dark:border-white/30">
//                             {/* Question assets */}
//                             {questionAssets.length > 0 && (
//                               <View className="mb-3">
//                                 <AssetRenderer assets={questionAssets} />
//                               </View>
//                             )}

//                             {/* Read-only options */}
//                             <OptionList
//                               options={question.options}
//                               selectedOptionId={attempt?.selectedOptionId}
//                               correctOptionId={correctOptionId}
//                               answerLocked={true}
//                               onSelectOption={() => {}}
//                               contentLanguage={contentLanguage}
//                               contentDirection={contentDirection}
//                             />
//                           </View>
//                         )}
//                       </TouchableOpacity>
//                     </View>
//                   );
//                 })}
//               </View>
//             )}

//             {/* Pagination Controls */}
//             {selectedSessionPagination &&
//               selectedSessionPagination.totalPages > 1 && (
//                 <View className="mx-4 mt-3 flex-row items-center justify-between rounded-xl border border-gray-200 px-2 py-2 dark:border-slate-700">
//                   <TouchableOpacity
//                     onPress={handlePreviousPage}
//                     disabled={!selectedSessionPagination.hasPrevious || isLoading}
//                     className={`flex-row items-center rounded-lg px-3 py-2 ${
//                       selectedSessionPagination.hasPrevious && !isLoading
//                         ? "bg-gray-100 dark:bg-slate-800"
//                         : "opacity-40"
//                     }`}
//                     activeOpacity={0.7}
//                   >
//                     <MaterialCommunityIcons
//                       name="chevron-left"
//                       size={18}
//                       color={
//                         selectedSessionPagination.hasPrevious && !isLoading
//                           ? brandColors.primary
//                           : "#9CA3AF"
//                       }
//                     />
//                     <Text
//                       className={`text-xs font-medium ${
//                         selectedSessionPagination.hasPrevious && !isLoading
//                           ? "text-brand-primary"
//                           : "text-gray-400"
//                       }`}
//                     >
//                       {t("history.previous")}
//                     </Text>
//                   </TouchableOpacity>

//                   <Text className="text-xs font-semibold text-gray-500 dark:text-gray-400">
//                     {selectedSessionPagination.currentPage} /{" "}
//                     {selectedSessionPagination.totalPages}
//                   </Text>

//                   <TouchableOpacity
//                     onPress={handleNextPage}
//                     disabled={!selectedSessionPagination.hasNext || isLoading}
//                     className={`flex-row items-center rounded-lg px-3 py-2 ${
//                       selectedSessionPagination.hasNext && !isLoading
//                         ? "bg-gray-100 dark:bg-slate-800"
//                         : "opacity-40"
//                     }`}
//                     activeOpacity={0.7}
//                   >
//                     <Text
//                       className={`text-xs font-medium ${
//                         selectedSessionPagination.hasNext && !isLoading
//                           ? "text-brand-primary"
//                           : "text-gray-400"
//                       }`}
//                     >
//                       {t("history.next")}
//                     </Text>
//                     <MaterialCommunityIcons
//                       name="chevron-right"
//                       size={18}
//                       color={
//                         selectedSessionPagination.hasNext && !isLoading
//                           ? brandColors.primary
//                           : "#9CA3AF"
//                       }
//                     />
//                   </TouchableOpacity>
//                 </View>
//               )}
//           </>
//         )}

//         {/* Error banner */}
//         {error && (
//           <View className="mx-4 mt-3 flex-row items-center rounded-xl bg-red-50 p-3 dark:bg-red-900/20">
//             <MaterialCommunityIcons name="alert-circle-outline" size={18} color="#EF4444" />
//             <Text className="ml-2 flex-1 text-sm text-red-600 dark:text-red-400">
//               {error}
//             </Text>
//           </View>
//         )}
//       </ScrollView>
//     </AppScreen>
//   );
// }


import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Pressable,
} from "react-native";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";
import { useTranslation } from "react-i18next";
import { useNavigation, useRoute, useFocusEffect } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RouteProp } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { AppScreen, EmptyState } from "@/components/common";
import {
  OptionList,
  AssetRenderer,
  SessionSummaryChart,
} from "@/components/revision";
import { LanguageSwitcher } from "@/components/language-switcher/LanguageSwitcher";

import { useRevisionStore } from "@/store/revision";
import { useAuthStore } from "@/store/auth";
import { useLanguageStore } from "@/store/language";

import { useContentDirection } from "@/hooks/useContentDirection";
import { useHomeLanguages } from "@/hooks/useHomeLanguages";
import { useCategories } from "@/hooks/useCategories";

import { getLocalizedText, getBilingualText } from "@/utils/content-utils";
import { useShowOriginalAndTranslationStore } from "@/store/app";
import { brandColors, queryClient } from "@/config";
import { QUERY_KEYS } from "@/constants";

import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
import type { Question } from "@/types/revision";
import type { LanguageInfo } from "@/types";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type HistoryNavProp = NativeStackNavigationProp<
  HomeStackParamList,
  "PracticeHistoryScreen"
>;

type HistoryRouteProp = RouteProp<HomeStackParamList, "PracticeHistoryScreen">;

type HeaderProps = {
  title: string;
  subtitle: string;
  direction: ReturnType<typeof useContentDirection>;
  isStarting: boolean;
  isLoading: boolean;
  onBack: () => void;
  onStartAgain: () => void;
  backLabel: string;
  startAgainLabel: string;
};

function HistoryHeader({
  title,
  subtitle,
  direction,
  isStarting,
  isLoading,
  onBack,
  onStartAgain,
  backLabel,
  startAgainLabel,
}: HeaderProps) {
  return (
    <View
      className="overflow-hidden rounded-b-[0px] px-5 pb-5 pt-3"
      style={{
        backgroundColor: brandColors.primary,
        shadowColor: brandColors.primary,
        shadowOpacity: 0.22,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 8 },
        elevation: 5,
      }}
    >
      <View className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-black/20" />
      <View className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-black/20" />

      <View
        className="items-center justify-between"
        style={{ flexDirection: direction.rowDirection }}
      >
        <Pressable
          onPress={onBack}
          className="h-11 w-11 items-center justify-center rounded-2xl bg-white/15"
          accessibilityRole="button"
          accessibilityLabel={backLabel}
        >
          <MaterialCommunityIcons
            name={direction.isRTL ? "chevron-right" : "chevron-left"}
            size={26}
            color="white"
          />
        </Pressable>

        <View className="mx-3 flex-1">
          <Text
            className="text-xs font-bold uppercase tracking-[2px] text-white/70"
            style={{
              textAlign: direction.textAlign,
              writingDirection: direction.writingDirection,
            }}
          >
            {subtitle}
          </Text>

          <Text
            className="mt-1 text-2xl font-extrabold leading-8 text-white"
            numberOfLines={2}
            style={{
              textAlign: direction.textAlign,
              writingDirection: direction.writingDirection,
            }}
          >
            {title}
          </Text>
        </View>

        <TouchableOpacity
          onPress={onStartAgain}
          disabled={isStarting || isLoading}
          activeOpacity={0.85}
          className="h-12 min-w-12 items-center justify-center rounded-2xl bg-white px-3"
          style={{ opacity: isStarting || isLoading ? 0.65 : 1 }}
        >
          {isStarting ? (
            <ActivityIndicator size="small" color={brandColors.primary} />
          ) : (
            <>
              <MaterialCommunityIcons
                name="restart"
                size={21}
                color={brandColors.primary}
              />
              <Text className="mt-0.5 text-[10px] font-extrabold text-brand-primary">
                {startAgainLabel}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

type SummaryStatProps = {
  label: string;
  value: string | number;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  tone: "success" | "danger" | "neutral";
  direction: ReturnType<typeof useContentDirection>;
};

function SummaryStat({ label, value, icon, tone, direction }: SummaryStatProps) {
  const color =
    tone === "success"
      ? "#10B981"
      : tone === "danger"
        ? "#EF4444"
        : brandColors.primary;

  return (
    <View className="flex-1 rounded-3xl bg-white p-4 dark:bg-gray-900">
      <View
        className="items-center justify-between"
        style={{ flexDirection: direction.rowDirection }}
      >
        <View className="h-10 w-10 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800">
          <MaterialCommunityIcons name={icon} size={21} color={color} />
        </View>

        <Text
          className="flex-1 text-xs font-bold uppercase tracking-wide text-gray-400"
          numberOfLines={2}
          style={{ textAlign: "center" }}
        >
          {label}
        </Text>
      </View>

      <Text
        className="mt-3 text-2xl font-extrabold text-gray-950 dark:text-white"
        style={{ textAlign: "center" }}
      >
        {value}
      </Text>
    </View>
  );
}

type PaginationButtonProps = {
  label: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  disabled: boolean;
  onPress: () => void;
  direction: ReturnType<typeof useContentDirection>;
  iconPosition: "left" | "right";
};

function PaginationButton({
  label,
  icon,
  disabled,
  onPress,
  direction,
  iconPosition,
}: PaginationButtonProps) {
  const rowDirection =
    iconPosition === "left"
      ? direction.rowDirection
      : direction.isRTL
        ? "row"
        : "row-reverse";

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.75}
      className={`flex-1 rounded-2xl px-4 py-3 ${
        disabled ? "bg-gray-100 dark:bg-gray-800" : "bg-brand-primary/10"
      }`}
      style={{ opacity: disabled ? 0.45 : 1 }}
    >
      <View
        className="items-center justify-center"
        style={{ flexDirection: rowDirection }}
      >
        <MaterialCommunityIcons
          name={icon}
          size={20}
          color={disabled ? "#9CA3AF" : brandColors.primary}
        />

        <Text
          className={`mx-1 text-sm font-extrabold ${
            disabled ? "text-gray-400" : "text-brand-primary"
          }`}
          style={{ textAlign: "center" }}
        >
          {label}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export function PracticeHistoryScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<HistoryNavProp>();
  const route = useRoute<HistoryRouteProp>();
  const direction = useContentDirection();

  const { categoryId, licenceCategoryId } = route.params;

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const contentLanguage = useLanguageStore((s) => s.language);
  const contentDirection = useLanguageStore((s) => s.contentDirection);
  const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
  const selectLanguage = useLanguageStore((s) => s.selectLanguage);
  const isRTL = contentDirection === "rtl";

  const showOriginalAndTranslation = useShowOriginalAndTranslationStore(
    (s) => s.showOriginalAndTranslation,
  );

  const { languages } = useHomeLanguages();
  const { isDark } = useResolvedTheme();

  const { data: categories = [] } = useCategories(licenceCategoryId);

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === categoryId) ?? null,
    [categories, categoryId],
  );

  const completedSessionIds = useMemo(
    () => [...(selectedCategory?.completedSessionIds ?? [])],
    [selectedCategory],
  );

  const {
    selectedSessionId,
    selectedSessionSummary,
    selectedSessionQuestions,
    selectedSessionPagination,
    categoryName,
    isLoading,
    error,
    openCompletedSession,
    loadCompletedSessionPage,
    initializeSession,
  } = useRevisionStore();

  const [expandedQuestionId, setExpandedQuestionId] = useState<number | null>(
    null,
  );
  const [isStarting, setIsStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  const hasGuardedRef = useRef(false);

  useEffect(() => {
    if (hasGuardedRef.current) return;

    if (!isAuthenticated) {
      hasGuardedRef.current = true;
      navigation.replace("SignInScreen");
      return;
    }

    if (!categoryId) {
      hasGuardedRef.current = true;
      navigation.goBack();
    }
  }, [isAuthenticated, categoryId, navigation]);

  useFocusEffect(
    useCallback(() => {
      if (completedSessionIds.length > 0) {
        openCompletedSession(completedSessionIds[0]);
      }
    }, [completedSessionIds.length, openCompletedSession]),
  );

  const handleBack = useCallback(() => {
    navigation.navigate("Categories", { licenceCategoryId });
  }, [navigation, licenceCategoryId]);

  const handleSessionTabPress = useCallback(
    (sessionId: string) => {
      openCompletedSession(sessionId);
      setExpandedQuestionId(null);
    },
    [openCompletedSession],
  );

  const handleStartAgain = useCallback(async () => {
    try {
      setIsStarting(true);
      setStartError(null);

      await initializeSession({
        categoryId,
        licenceCategoryId,
        restart: true,
      });

      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.CATEGORIES],
      });

      navigation.replace("QuestionScreen");
    } catch {
      setStartError(t("history.failedToStart"));
    } finally {
      setIsStarting(false);
    }
  }, [categoryId, licenceCategoryId, initializeSession, navigation, t]);

  const toggleQuestion = useCallback((questionId: number) => {
    setExpandedQuestionId((prev) => (prev === questionId ? null : questionId));
  }, []);

  const handleLanguageSelect = useCallback(
    (lang: LanguageInfo) => {
      selectLanguage(lang.id, lang.code, lang.direction);
    },
    [selectLanguage],
  );

  const handlePreviousPage = useCallback(() => {
    loadCompletedSessionPage("previous");
  }, [loadCompletedSessionPage]);

  const handleNextPage = useCallback(() => {
    loadCompletedSessionPage("next");
  }, [loadCompletedSessionPage]);

  const resolveAttempt = (question: Question) =>
    question.currentSessionAttempt ?? (question as any).attempt;

  const displayName = selectedCategory?.name ?? (categoryName || t("history.title"));

  const correctCount = selectedSessionSummary?.correctlyAnswered ?? 0;
  const incorrectCount = selectedSessionSummary?.incorrectlyAnswered ?? 0;
  const totalReviewed = correctCount + incorrectCount;

  return (
    <AppScreen edges={["top", "left", "right"]}>
      <View className="flex-1 bg-gray-50 dark:bg-black">
        <HistoryHeader
          title={displayName}
          subtitle={t("history.sessionHistory")}
          direction={direction}
          isStarting={isStarting}
          isLoading={isLoading}
          onBack={handleBack}
          onStartAgain={handleStartAgain}
          backLabel={t("history.backToCategories")}
          startAgainLabel={t("history.startAgain")}
        />

        {languages.length > 0 && (
          <View className="px-1 pb-3 pt-4">
            {/* <View className="rounded-3xl bg-white p-4 dark:bg-gray-900">
              <Text
                className="mb-3 text-base font-extrabold text-gray-950 dark:text-white"
                style={{
                  textAlign: direction.textAlign,
                  writingDirection: direction.writingDirection,
                }}
              >
                {t("home.selectLanguage")}
              </Text>

              
            </View> */}

            <LanguageSwitcher
              languages={languages}
              selectedLanguageId={selectedLanguageId}
              onSelectLanguage={handleLanguageSelect}
            />
          </View>
        )}

        {startError && (
          <View className="mx-5 mb-3 rounded-3xl bg-red-50 p-4 dark:bg-red-900/20">
            <View
              className="items-start"
              style={{ flexDirection: direction.rowDirection }}
            >
              <MaterialCommunityIcons
                name="alert-circle"
                size={20}
                color="#EF4444"
              />

              <Text
                className="mx-2 flex-1 text-sm font-semibold leading-6 text-red-600 dark:text-red-400"
                style={{
                  textAlign: direction.textAlign,
                  writingDirection: direction.writingDirection,
                }}
              >
                {startError}
              </Text>
            </View>
          </View>
        )}

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          style={{ direction: direction.isRTL ? "rtl" : "ltr" }}
        >
          {completedSessionIds.length === 0 && !isLoading && (
            <View className="mt-4 rounded-[32px] bg-white p-6 dark:bg-gray-900">
              <EmptyState
                icon="📝"
                title={t("history.noCompletedSessions")}
                message={t("history.noCompletedSessionsMessage")}
              />

              <TouchableOpacity
                onPress={handleStartAgain}
                disabled={isStarting}
                className="mt-6 rounded-3xl bg-brand-primary px-8 py-4"
                activeOpacity={0.85}
              >
                {isStarting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text className="text-center text-base font-extrabold text-white">
                    {t("history.startAgain")}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {completedSessionIds.length > 0 && (
            <>
              <View className="pt-2">
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{
                    gap: 8,
                    paddingVertical: 8,
                  }}
                >
                  {completedSessionIds.map((sessionId, idx) => {
                    const isActive = sessionId === selectedSessionId;

                    return (
                      <TouchableOpacity
                        key={sessionId}
                        onPress={() => handleSessionTabPress(sessionId)}
                        activeOpacity={0.75}
                        className={`rounded-2xl px-4 py-3 ${
                          isActive
                            ? "bg-brand-primary"
                            : "bg-white dark:bg-gray-900"
                        }`}
                        style={{
                          shadowColor: isActive ? brandColors.primary : "#000",
                          shadowOpacity: isActive ? 0.2 : 0.05,
                          shadowRadius: 10,
                          shadowOffset: { width: 0, height: 5 },
                          elevation: isActive ? 3 : 1,
                        }}
                      >
                        <Text
                          className={`text-xs font-extrabold ${
                            isActive
                              ? "text-white"
                              : "text-gray-700 dark:text-gray-300"
                          }`}
                        >
                          {idx === 0
                            ? t("history.latest")
                            : `${t("history.attempt")} ${
                                completedSessionIds.length - idx
                              }`}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              <View className="mt-3 flex-row gap-3">
                <SummaryStat
                  label={t("history.correct")}
                  value={correctCount}
                  icon="check-circle-outline"
                  tone="success"
                  direction={direction}
                />

                <SummaryStat
                  label={t("history.incorrect")}
                  value={incorrectCount}
                  icon="close-circle-outline"
                  tone="danger"
                  direction={direction}
                />

                <SummaryStat
                  label={'Total'}
                  value={totalReviewed}
                  icon="clipboard-list-outline"
                  tone="neutral"
                  direction={direction}
                />
              </View>

              <View className="mt-5 rounded-[32px] bg-white p-5 dark:bg-gray-900">
                <View
                  className="mb-4 items-center justify-between"
                  style={{ flexDirection: direction.rowDirection }}
                >
                  <View className="flex-1">
                    <Text
                      className="text-lg font-extrabold text-gray-950 dark:text-white"
                      style={{
                        textAlign: direction.textAlign,
                        writingDirection: direction.writingDirection,
                      }}
                    >
                      {t("history.sessionHistory")}
                    </Text>

                    <Text
                      className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400"
                      style={{
                        textAlign: direction.textAlign,
                        writingDirection: direction.writingDirection,
                      }}
                    >
                      {displayName}
                    </Text>
                  </View>

                  <View className="h-11 w-11 items-center justify-center rounded-2xl bg-brand-primary/10">
                    <MaterialCommunityIcons
                      name="chart-donut"
                      size={23}
                      color={brandColors.primary}
                    />
                  </View>
                </View>

                <SessionSummaryChart
                  correct={correctCount}
                  incorrect={incorrectCount}
                />
              </View>

              {isLoading && selectedSessionQuestions.length === 0 ? (
                <View className="mt-5 rounded-[32px] bg-white p-8 dark:bg-gray-900">
                  <ActivityIndicator size="large" color={brandColors.primary} />

                  <Text className="mt-4 text-center text-sm font-semibold text-gray-500 dark:text-gray-400">
                    {t("common.loading", {
                      defaultValue: "Loading...",
                    })}
                  </Text>
                </View>
              ) : (
                <View className="mt-6">
                  <Text
                    className="mb-3 text-lg font-extrabold text-gray-950 dark:text-white"
                    style={{
                      textAlign: direction.textAlign,
                      writingDirection: direction.writingDirection,
                    }}
                  >
                    {t("history.questions", {
                      defaultValue: "Questions",
                    })}
                  </Text>

                  {selectedSessionQuestions.map((question, index) => {
                    const isExpanded = expandedQuestionId === question.id;
                    const attempt = resolveAttempt(question);
                    const isCorrect = Boolean(attempt?.isCorrect);
                    const hasAttempt = attempt != null;

                    const translatedQuestionText = getLocalizedText(
                      question.text,
                      question.translations,
                      contentLanguage,
                      ["question", "text", "body"],
                    );
                    const { primary: questionPrimary, secondary: questionSecondary } = getBilingualText(
                      question.text ?? "",
                      translatedQuestionText,
                      contentLanguage,
                      showOriginalAndTranslation,
                    );

                    const correctOptionId = question.options.find(
                      (option) => option.isCorrect,
                    )?.id;

                    const questionAssets = question.assets ?? [];

                    const statusColor = !hasAttempt
                      ? "#6B7280"
                      : isCorrect
                        ? "#10B981"
                        : "#EF4444";

                    return (
                      <View key={question.id} className="mb-3">
                        <TouchableOpacity
                          onPress={() => toggleQuestion(question.id)}
                          activeOpacity={0.78}
                          className={`overflow-hidden rounded-3xl bg-white dark:bg-gray-900 ${
                            isExpanded ? "p-4" : "p-4"
                          }`}
                          style={{
                            shadowColor: isExpanded ? brandColors.primary : "#000",
                            shadowOpacity: isExpanded ? 0.12 : 0.05,
                            shadowRadius: isExpanded ? 14 : 10,
                            shadowOffset: { width: 0, height: 5 },
                            elevation: isExpanded ? 3 : 1,
                            borderWidth: 1,
                            borderColor: isExpanded
                              ? brandColors.primary
                              : isDark
                                ? "#1F2937"
                                : "#F3F4F6",
                          }}
                        >
                          <View
                            className="items-start"
                            style={{
                              flexDirection: isRTL ? "row-reverse" : "row",
                            }}
                          >
                            <View
                              className="h-11 w-11 items-center justify-center rounded-2xl"
                              style={{ backgroundColor: `${statusColor}18` }}
                            >
                              <Text
                                style={{
                                  color: statusColor,
                                  fontWeight: "900",
                                  fontSize: Math.round(
                                    13 * (SCREEN_WIDTH >= 768 ? 1.2 : 1),
                                  ),
                                }}
                              >
                                Q{index + 1}
                              </Text>
                            </View>

                            <View className="mx-3 flex-1">
                              <View
                                className="mb-2 items-center"
                                style={{
                                  flexDirection: isRTL ? "row-reverse" : "row",
                                }}
                              >
                                <View
                                  className="rounded-full px-2.5 py-1"
                                  style={{
                                    backgroundColor: `${statusColor}18`,
                                  }}
                                >
                                  <Text
                                    className="text-[10px] font-extrabold uppercase"
                                    style={{ color: statusColor }}
                                  >
                                    {!hasAttempt
                                      ? t("history.notAnswered", {
                                          defaultValue: "Not answered",
                                        })
                                      : isCorrect
                                        ? t("history.correct")
                                        : t("history.incorrect")}
                                  </Text>
                                </View>
                              </View>

                              <Text
                                className="text-sm leading-6 text-gray-800 dark:text-gray-200"
                                numberOfLines={isExpanded ? undefined : 2}
                                style={{
                                  textAlign: isRTL ? "right" : "left",
                                  writingDirection: contentDirection,
                                  fontWeight: "700",
                                }}
                              >
                                {questionPrimary}
                              </Text>
                              {questionSecondary && (
                                <Text
                                  className="mt-1 text-xs italic leading-5 text-gray-500 dark:text-gray-400"
                                  numberOfLines={isExpanded ? undefined : 2}
                                  style={{
                                    textAlign: isRTL ? "right" : "left",
                                    writingDirection: contentDirection,
                                  }}
                                >
                                  {questionSecondary}
                                </Text>
                              )}
                            </View>

                            <View className="h-9 w-9 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                              <MaterialCommunityIcons
                                name={
                                  isExpanded ? "chevron-up" : "chevron-down"
                                }
                                size={22}
                                color="#9CA3AF"
                              />
                            </View>
                          </View>

                          {isExpanded && (
                            <View className="mt-4 border-t border-gray-100 pt-4 dark:border-gray-800">
                              {questionAssets.length > 0 && (
                                <View className="mb-4 overflow-hidden rounded-2xl">
                                  <AssetRenderer assets={questionAssets} />
                                </View>
                              )}

                              <OptionList
                                options={question.options}
                                selectedOptionIds={attempt?.selectedOptionIds ?? []}
                                correctOptionIds={
                                  question.options.filter((o) => o.isCorrect).map((o) => o.id)
                                }
                                answerLocked={true}
                                onToggleOption={() => {}}
                                contentLanguage={contentLanguage}
                                contentDirection={contentDirection}
                              />
                            </View>
                          )}
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                </View>
              )}

              {selectedSessionPagination &&
                selectedSessionPagination.totalPages > 1 && (
                  <View className="mt-4 rounded-[28px] bg-white p-4 dark:bg-gray-900">
                    <View className="mb-3 items-center">
                      <View className="rounded-full bg-gray-100 px-4 py-2 dark:bg-gray-800">
                        <Text className="text-sm font-extrabold text-gray-600 dark:text-gray-300">
                          {selectedSessionPagination.currentPage} /{" "}
                          {selectedSessionPagination.totalPages}
                        </Text>
                      </View>
                    </View>

                    <View
                      className="gap-3"
                      style={{ flexDirection: direction.rowDirection }}
                    >
                      <PaginationButton
                        label={t("history.previous")}
                        icon={
                          direction.isRTL ? "chevron-right" : "chevron-left"
                        }
                        disabled={
                          !selectedSessionPagination.hasPrevious || isLoading
                        }
                        onPress={handlePreviousPage}
                        direction={direction}
                        iconPosition="left"
                      />

                      <PaginationButton
                        label={t("history.next")}
                        icon={
                          direction.isRTL ? "chevron-left" : "chevron-right"
                        }
                        disabled={!selectedSessionPagination.hasNext || isLoading}
                        onPress={handleNextPage}
                        direction={direction}
                        iconPosition="right"
                      />
                    </View>
                  </View>
                )}
            </>
          )}

          {error && (
            <View className="mt-4 rounded-3xl bg-red-50 p-4 dark:bg-red-900/20">
              <View
                className="items-start"
                style={{ flexDirection: direction.rowDirection }}
              >
                <MaterialCommunityIcons
                  name="alert-circle-outline"
                  size={20}
                  color="#EF4444"
                />

                <Text
                  className="mx-2 flex-1 text-sm font-semibold leading-6 text-red-600 dark:text-red-400"
                  style={{
                    textAlign: direction.textAlign,
                    writingDirection: direction.writingDirection,
                  }}
                >
                  {error}
                </Text>
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </AppScreen>
  );
}
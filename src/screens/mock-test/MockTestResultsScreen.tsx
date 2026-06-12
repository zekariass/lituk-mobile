// import { useState, useEffect, useCallback, useMemo } from "react";
// import {
//   View,
//   Text,
//   ScrollView,
//   TouchableOpacity,
//   Dimensions,
//   ActivityIndicator,
// } from "react-native";
// import { useTranslation } from "react-i18next";
// import { useNavigation, useRoute } from "@react-navigation/native";
// import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
// import type { RouteProp } from "@react-navigation/native";
// import { MaterialCommunityIcons } from "@expo/vector-icons";
// import RenderHtml from "react-native-render-html";
// import { AppScreen } from "@/components/common";
// import { AssetRenderer } from "@/components/revision";
// import { LanguageSwitcher } from "@/components/language-switcher";
// import { useResolvedTheme } from "@/hooks/useResolvedTheme";
// import { useContentDirection } from "@/hooks/useContentDirection";
// import { useHomeLanguages } from "@/hooks/useHomeLanguages";
// import { useLanguageStore } from "@/store/language";
// import { fetchMockTestResults } from "@/api/mock-test";
// import { sortAssets } from "@/utils/content-utils";
// import { brandColors } from "@/config";
// import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
// import type {
//   SubmitMockTestAnswersResponse,
//   MockTestQuestionResult,
// } from "@/types/mock-test";
// import type { LanguageInfo } from "@/types";

// type NavProp = NativeStackNavigationProp<HomeStackParamList, "MockTestResultsScreen">;
// type ResultsRoute = RouteProp<HomeStackParamList, "MockTestResultsScreen">;

// const { width: SCREEN_WIDTH } = Dimensions.get("window");

// // ── Localized text helpers ──

// const getLocalizedString = (
//   fallback: string,
//   translations: Record<string, any> | undefined,
//   lang: string,
//   keys: string[] = ["text"],
// ): string => {
//   if (!lang || !translations?.[lang]) return fallback;
//   const t = translations[lang];
//   for (const k of keys) {
//     if (typeof t?.[k] === "string" && t[k].trim()) return t[k];
//   }
//   return fallback;
// };

// const formatTime = (totalSeconds: number): string => {
//   const m = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
//   const s = (totalSeconds % 60).toString().padStart(2, "0");
//   return `${m}:${s}`;
// };

// const safeAccuracy = (correct: number, total: number): number => {
//   if (!total || total <= 0) return 0;
//   return (correct / total) * 100;
// };

// export function MockTestResultsScreen() {
//   const { t } = useTranslation();
//   const navigation = useNavigation<NavProp>();
//   const route = useRoute<ResultsRoute>();
//   const { colors, isDark } = useResolvedTheme();
//   const direction = useContentDirection();

//   const { languages } = useHomeLanguages();
//   const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
//   const selectLanguage = useLanguageStore((s) => s.selectLanguage);

//   const selectedLanguageCode = useMemo(() => {
//     const lang = languages.find((l) => l.id === selectedLanguageId);
//     return lang?.code ?? "";
//   }, [languages, selectedLanguageId]);

//   const params = route.params as
//     | { testId?: number; results?: SubmitMockTestAnswersResponse }
//     | undefined;
//   const passedResults = params?.results;
//   const testId = params?.testId;

//   const [results, setResults] = useState<SubmitMockTestAnswersResponse | null>(
//     passedResults ?? null,
//   );
//   const [loading, setLoading] = useState(!passedResults);
//   const [questionsLoading, setQuestionsLoading] = useState(
//     !passedResults?.questions?.length,
//   );
//   const [error, setError] = useState<string | null>(null);
//   const [showIncorrectOnly, setShowIncorrectOnly] = useState(false);
//   const [categoryOpen, setCategoryOpen] = useState(true);
//   const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

//   // Resolve test ID from multiple possible sources (API may use `id` or `mockTestId`)
//   const resolvedTestId = useMemo(() => {
//     if (testId) return testId;
//     if (!passedResults) return null;
//     const r = passedResults as any;
//     return r?.id ?? r?.mockTestId ?? r?.data?.id ?? r?.data?.mockTestId ?? null;
//   }, [testId, passedResults]);

//   // ── Always fetch full results from API (submit response may lack questions) ──
//   useEffect(() => {
//     if (!resolvedTestId) {
//       if (!passedResults) {
//         setError(t("mockTest.result.noResults"));
//       }
//       setLoading(false);
//       setQuestionsLoading(false);
//       return;
//     }

//     let cancelled = false;

//     const load = async (attempt = 1): Promise<void> => {
//       try {
//         const data = await fetchMockTestResults(resolvedTestId);
//         if (cancelled) return;

//         if (data?.questions?.length) {
//           setResults(data);
//           setQuestionsLoading(false);
//         } else if (attempt < 3) {
//           // Results may not be ready immediately after submission — retry
//           await new Promise((r) => setTimeout(r, 1500 * attempt));
//           if (!cancelled) return load(attempt + 1);
//         } else {
//           // Give up retrying — use whatever we have
//           setResults((prev) => data ?? prev);
//           setQuestionsLoading(false);
//         }
//       } catch (err: any) {
//         if (cancelled) return;
//         if (attempt < 3) {
//           await new Promise((r) => setTimeout(r, 1500 * attempt));
//           if (!cancelled) return load(attempt + 1);
//         }
//         if (!passedResults) {
//           setError(err?.message ?? t("mockTest.result.loadError"));
//         }
//         setQuestionsLoading(false);
//       } finally {
//         if (!cancelled) setLoading(false);
//       }
//     };

//     load();

//     return () => {
//       cancelled = true;
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [resolvedTestId]);

//   const handleLanguageSelect = useCallback(
//     (lang: LanguageInfo) => {
//       selectLanguage(lang.id, lang.code, lang.direction);
//     },
//     [selectLanguage],
//   );

//   const handleTakeAnother = useCallback(() => {
//     navigation.navigate("MockTestStartScreen");
//   }, [navigation]);

//   const handleBackToDashboard = useCallback(() => {
//     navigation.navigate("HomeMain");
//   }, [navigation]);

//   const handleViewHistory = useCallback(() => {
//     navigation.navigate("MockTestHistoryScreen");
//   }, [navigation]);

//   const filteredQuestions = useMemo(() => {
//     if (!results) return [];
//     if (showIncorrectOnly)
//       return (results.questions ?? []).filter((q) => !q.isCorrect);
//     return results.questions ?? [];
//   }, [results, showIncorrectOnly]);

//   const handleToggleFilter = useCallback(
//     (incorrectOnly: boolean) => {
//       setShowIncorrectOnly(incorrectOnly);
//       setCurrentQuestionIndex(0);
//     },
//     [],
//   );

//   // ── Loading ──
//   if (loading) {
//     return (
//       <AppScreen>
//         <View className="flex-1 items-center justify-center">
//           <ActivityIndicator size="large" color={brandColors.primary} />
//           <Text className="mt-4 text-base text-gray-500 dark:text-gray-400">
//             {t("mockTest.common.loading")}
//           </Text>
//         </View>
//       </AppScreen>
//     );
//   }

//   if (error || !results) {
//     return (
//       <AppScreen>
//         <View className="flex-1 items-center justify-center p-6">
//           <MaterialCommunityIcons
//             name="alert-circle-outline"
//             size={56}
//             color={colors.textTertiary}
//           />
//           <Text className="mt-4 text-center text-base text-gray-500 dark:text-gray-400">
//             {error ?? t("mockTest.result.noResults")}
//           </Text>
//           <TouchableOpacity
//             onPress={() => navigation.goBack()}
//             className="mt-4 rounded-xl bg-brand-primary px-6 py-3"
//             activeOpacity={0.8}
//           >
//             <Text className="font-semibold text-white">
//               {t("mockTest.result.back")}
//             </Text>
//           </TouchableOpacity>
//         </View>
//       </AppScreen>
//     );
//   }

//   // ── Derived values ──
//   const isPassed = results.passed;
//   const heroColor = isPassed ? "#10B981" : "#EF4444";
//   const heroIcon: React.ComponentProps<typeof MaterialCommunityIcons>["name"] =
//     isPassed ? "check-circle" : "close-circle";
//   const accuracyRate = safeAccuracy(results.correctAnswers, results.totalQuestions);
//   const cardBg = isDark ? "bg-slate-800" : "bg-slate-50";
//   const cardBorder = isDark ? "border-slate-700" : "border-slate-200";

//   const currentQuestion: MockTestQuestionResult | undefined =
//     filteredQuestions[currentQuestionIndex];
//   const isFirstQuestion = currentQuestionIndex === 0;
//   const isLastQuestion = currentQuestionIndex >= filteredQuestions.length - 1;

//   return (
//     <AppScreen>
//       {/* ── Sticky Top Bar ── */}
//       <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 }}>
//         <View className="flex-row items-center justify-between">
//           <TouchableOpacity
//             onPress={() => navigation.goBack()}
//             className="flex-row items-center"
//             activeOpacity={0.7}
//           >
//             <MaterialCommunityIcons
//               name={direction.isRTL ? "chevron-right" : "chevron-left"}
//               size={24}
//               color={brandColors.primary}
//             />
//             <Text className="text-sm font-medium text-brand-primary">
//               {t("mockTest.result.back")}
//             </Text>
//           </TouchableOpacity>

//           <TouchableOpacity
//             onPress={handleViewHistory}
//             className="flex-row items-center rounded-lg border border-brand-primary/30 px-3 py-1.5"
//             activeOpacity={0.7}
//           >
//             <Text className="text-sm font-medium text-brand-primary">
//               {t("mockTest.result.backToHistory")}
//             </Text>
//             <MaterialCommunityIcons
//               name="clipboard-text-outline"
//               size={16}
//               color={brandColors.primary}
//               style={{ marginStart: 4 }}
//             />
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* ── Sticky Language Switcher ── */}
//       {languages.length > 0 && (
//         <View style={{ paddingHorizontal: 16, paddingTop: 2, paddingBottom: 4 }}>
//           <LanguageSwitcher
//             languages={languages}
//             selectedLanguageId={selectedLanguageId}
//             onSelectLanguage={handleLanguageSelect}
//           />
//         </View>
//       )}

//       <ScrollView
//         className="flex-1"
//         contentContainerStyle={{ paddingBottom: 32, paddingHorizontal: 16 }}
//         showsVerticalScrollIndicator={false}
//         style={{ direction: direction.isRTL ? "rtl" : "ltr" }}
//       >
//         {/* ── Pass/Fail Hero ── */}
//         <View
//           className={`mt-2 items-center rounded-2xl border p-6 ${cardBorder} ${cardBg}`}
//         >
//           <MaterialCommunityIcons
//             name={heroIcon}
//             size={64}
//             color={heroColor}
//           />
//           <Text
//             className="mt-2 text-2xl font-extrabold"
//             style={{ color: heroColor }}
//           >
//             {isPassed
//               ? t("mockTest.result.passed")
//               : t("mockTest.result.failed")}
//           </Text>
//           <Text className="mt-1 text-center text-base text-gray-500 dark:text-gray-400">
//             {t("mockTest.result.scoreLabel", {
//               correct: results.correctAnswers,
//               total: results.totalQuestions,
//             })}
//           </Text>
//         </View>

//         {/* ── Stat Cards (2×2) ── */}
//         <View className="mt-4">
//           <View className="flex-row gap-3">
//             <ResultStatCard
//               icon="trophy-outline"
//               label={t("mockTest.result.score")}
//               value={`${results.correctAnswers}/${results.totalQuestions}`}
//               isDark={isDark}
//             />
//             <ResultStatCard
//               icon="bullseye-arrow"
//               label={t("mockTest.result.accuracy")}
//               value={`${accuracyRate.toFixed(1)}%`}
//               isDark={isDark}
//             />
//           </View>
//           <View className="mt-3 flex-row gap-3">
//             <ResultStatCard
//               icon="clock-outline"
//               label={t("mockTest.result.timeTaken")}
//               value={formatTime(results.timeTakenSeconds ?? 0)}
//               isDark={isDark}
//             />
//             <ResultStatCard
//               icon="check-circle-outline"
//               label={t("mockTest.result.passMark")}
//               value={`${results.passingScore}`}
//               isDark={isDark}
//             />
//           </View>
//         </View>

//         {/* ── Category Breakdown ── */}
//         {(results.categoryBreakdown?.length ?? 0) > 0 && (
//           <View
//             className={`mt-4 rounded-2xl border p-4 ${cardBorder} ${cardBg}`}
//           >
//             <TouchableOpacity
//               onPress={() => setCategoryOpen((v) => !v)}
//               className="flex-row items-center justify-between"
//               activeOpacity={0.7}
//             >
//               <Text className="text-base font-bold text-gray-900 dark:text-white">
//                 {t("mockTest.result.categoryBreakdown")}
//               </Text>
//               <MaterialCommunityIcons
//                 name={categoryOpen ? "chevron-up" : "chevron-down"}
//                 size={22}
//                 color={colors.textSecondary}
//               />
//             </TouchableOpacity>

//             {categoryOpen && (
//               <View className="mt-3">
//                 {(results.categoryBreakdown ?? []).map((cat) => {
//                   const pct = safeAccuracy(
//                     cat.correctAnswers,
//                     cat.totalQuestions,
//                   );
//                   const barColor =
//                     pct >= 80
//                       ? "#10B981"
//                       : pct >= 60
//                         ? "#F59E0B"
//                         : "#EF4444";
//                   const catName = getLocalizedString(
//                     cat.categoryName,
//                     cat.translations,
//                     selectedLanguageCode,
//                     ["name", "categoryName", "text"],
//                   );

//                   return (
//                     <View key={cat.categoryId} className="mb-3">
//                       <View className="mb-1 flex-row items-center justify-between">
//                         <Text
//                           className="flex-1 text-sm font-medium text-gray-700 dark:text-gray-300"
//                           numberOfLines={1}
//                           style={{
//                             textAlign: direction.textAlign,
//                             writingDirection: direction.writingDirection,
//                           }}
//                         >
//                           {catName}
//                         </Text>
//                         <Text
//                           className="text-sm font-bold"
//                           style={{ color: barColor }}
//                         >
//                           {Math.round(pct)}%{" "}
//                           <Text className="font-normal text-gray-500 dark:text-gray-400">
//                             ({cat.totalQuestions})
//                           </Text>
//                         </Text>
//                       </View>
//                       <View className="h-2.5 overflow-hidden rounded-full bg-gray-200 dark:bg-slate-600">
//                         <View
//                           style={{
//                             width: `${Math.min(Math.max(pct, 1), 100)}%`,
//                             backgroundColor: barColor,
//                           }}
//                           className="h-full rounded-full"
//                         />
//                       </View>
//                     </View>
//                   );
//                 })}
//               </View>
//             )}
//           </View>
//         )}

//         {/* ── Question Review ── */}
//         <View className="mt-4">
//           {/* Header + Filter */}
//           <View className="mb-3 flex-row items-center justify-between">
//             <Text className="text-base font-bold text-gray-900 dark:text-white">
//               {t("mockTest.result.questionReview")}
//             </Text>
//             <View className="flex-row items-center gap-1">
//               <TouchableOpacity
//                 onPress={() => handleToggleFilter(false)}
//                 className="flex-row items-center px-2 py-1"
//                 activeOpacity={0.7}
//               >
//                 <View
//                   className={`me-1 h-4 w-4 items-center justify-center rounded-full border-2 ${
//                     !showIncorrectOnly
//                       ? "border-brand-primary"
//                       : "border-gray-400 dark:border-gray-500"
//                   }`}
//                 >
//                   {!showIncorrectOnly && (
//                     <View className="h-2 w-2 rounded-full bg-brand-primary" />
//                   )}
//                 </View>
//                 <Text
//                   className={`text-xs font-semibold ${
//                     !showIncorrectOnly
//                       ? "text-brand-primary"
//                       : "text-gray-500 dark:text-gray-400"
//                   }`}
//                 >
//                   {t("mockTest.result.showAll")}
//                 </Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 onPress={() => handleToggleFilter(true)}
//                 className="flex-row items-center px-2 py-1"
//                 activeOpacity={0.7}
//               >
//                 <View
//                   className={`me-1 h-4 w-4 items-center justify-center rounded-full border-2 ${
//                     showIncorrectOnly
//                       ? "border-red-500"
//                       : "border-gray-400 dark:border-gray-500"
//                   }`}
//                 >
//                   {showIncorrectOnly && (
//                     <View className="h-2 w-2 rounded-full bg-red-500" />
//                   )}
//                 </View>
//                 <Text
//                   className={`text-xs font-semibold ${
//                     showIncorrectOnly
//                       ? "text-red-500"
//                       : "text-gray-500 dark:text-gray-400"
//                   }`}
//                 >
//                   {t("mockTest.result.incorrectOnly")}
//                 </Text>
//               </TouchableOpacity>
//             </View>
//           </View>

//           {/* Questions loading */}
//           {questionsLoading && (
//             <View
//               className={`rounded-2xl border p-6 ${cardBorder} ${cardBg}`}
//             >
//               <View className="items-center">
//                 <ActivityIndicator size="small" color={brandColors.primary} />
//                 <Text className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
//                   {t("mockTest.common.loading")}
//                 </Text>
//               </View>
//             </View>
//           )}

//           {/* All correct message */}
//           {!questionsLoading &&
//             filteredQuestions.length === 0 &&
//             showIncorrectOnly && (
//               <View
//                 className={`rounded-2xl border p-6 ${cardBorder} ${cardBg}`}
//               >
//                 <View className="items-center">
//                   <MaterialCommunityIcons
//                     name="check-circle"
//                     size={40}
//                     color="#10B981"
//                   />
//                   <Text className="mt-2 text-center text-base font-medium text-gray-600 dark:text-gray-400">
//                     {t("mockTest.result.allCorrect")}
//                   </Text>
//                 </View>
//               </View>
//             )}

//           {/* Current Question Card */}
//           {!questionsLoading && currentQuestion && (
//             <QuestionReviewCard
//               question={currentQuestion}
//               index={currentQuestionIndex}
//               total={filteredQuestions.length}
//               selectedLanguageCode={selectedLanguageCode}
//               direction={direction}
//               isDark={isDark}
//               colors={colors}
//               cardBg={cardBg}
//               cardBorder={cardBorder}
//               t={t}
//             />
//           )}

//           {/* Question Navigation */}
//           {!questionsLoading && filteredQuestions.length > 0 && (
//             <View className="mt-3 flex-row items-center justify-between">
//               <TouchableOpacity
//                 onPress={() =>
//                   setCurrentQuestionIndex((i) => Math.max(0, i - 1))
//                 }
//                 disabled={isFirstQuestion}
//                 className={`flex-row items-center rounded-lg border px-3 py-2 ${
//                   isFirstQuestion
//                     ? "border-gray-200 opacity-40 dark:border-slate-700"
//                     : "border-brand-primary"
//                 }`}
//                 activeOpacity={0.7}
//               >
//                 <MaterialCommunityIcons
//                   name={direction.isRTL ? "chevron-right" : "chevron-left"}
//                   size={18}
//                   color={
//                     isFirstQuestion ? colors.textTertiary : brandColors.primary
//                   }
//                 />
//                 <Text
//                   className={`text-sm font-semibold ${
//                     isFirstQuestion
//                       ? "text-gray-400"
//                       : "text-brand-primary"
//                   }`}
//                 >
//                   {t("mockTest.screen.previous")}
//                 </Text>
//               </TouchableOpacity>

//               <Text className="text-sm font-medium text-gray-500 dark:text-gray-400">
//                 {currentQuestionIndex + 1} / {filteredQuestions.length}
//               </Text>

//               <TouchableOpacity
//                 onPress={() =>
//                   setCurrentQuestionIndex((i) =>
//                     Math.min(filteredQuestions.length - 1, i + 1),
//                   )
//                 }
//                 disabled={isLastQuestion}
//                 className={`flex-row items-center rounded-lg border px-3 py-2 ${
//                   isLastQuestion
//                     ? "border-gray-200 opacity-40 dark:border-slate-700"
//                     : "border-brand-primary"
//                 }`}
//                 activeOpacity={0.7}
//               >
//                 <Text
//                   className={`text-sm font-semibold ${
//                     isLastQuestion
//                       ? "text-gray-400"
//                       : "text-brand-primary"
//                   }`}
//                 >
//                   {t("mockTest.screen.next")}
//                 </Text>
//                 <MaterialCommunityIcons
//                   name={direction.isRTL ? "chevron-left" : "chevron-right"}
//                   size={18}
//                   color={
//                     isLastQuestion ? colors.textTertiary : brandColors.primary
//                   }
//                 />
//               </TouchableOpacity>
//             </View>
//           )}
//         </View>

//         {/* ── Action Buttons ── */}
//         <View className="mt-6 gap-3">
//           <TouchableOpacity
//             onPress={handleTakeAnother}
//             className="rounded-xl bg-brand-primary py-3.5"
//             activeOpacity={0.8}
//           >
//             <Text className="text-center text-base font-extrabold uppercase tracking-wider text-white">
//               {t("mockTest.result.takeAnotherTest")}
//             </Text>
//           </TouchableOpacity>
//           <TouchableOpacity
//             // onPress={handleBackToDashboard}
//             onPress={handleViewHistory}
//             className="rounded-xl border-2 border-brand-primary py-3.5 flex-row items-center justify-center"
//             activeOpacity={0.8}
//           >
//             <Text className="text-center text-base font-extrabold uppercase tracking-wider text-brand-primary">
//               {/* {t("mockTest.result.backToDashboard")} */}
//               {t("mockTest.result.backToHistory")}
//             </Text>
//             <MaterialCommunityIcons
//               name="clipboard-text-outline"
//               size={16}
//               color={brandColors.primary}
//               style={{ marginStart: 4 }}
//             />
//           </TouchableOpacity>
//         </View>
//       </ScrollView>
//     </AppScreen>
//   );
// }

// // ── Stat Card ──

// interface ResultStatCardProps {
//   icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
//   label: string;
//   value: string;
//   isDark: boolean;
// }

// function ResultStatCard({ icon, label, value, isDark }: ResultStatCardProps) {
//   return (
//     <View
//       className={`flex-1 flex-row items-center rounded-xl border p-3 ${
//         isDark ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-slate-50"
//       }`}
//     >
//       <View
//         className="me-3 h-10 w-10 items-center justify-center rounded-lg"
//         style={{ backgroundColor: `${brandColors.primary}20` }}
//       >
//         <MaterialCommunityIcons
//           name={icon}
//           size={22}
//           color={brandColors.primary}
//         />
//       </View>
//       <View className="flex-1">
//         <Text className="text-xs font-medium text-gray-500 dark:text-gray-400">
//           {label}
//         </Text>
//         <Text className="text-lg font-extrabold text-gray-900 dark:text-white">
//           {value}
//         </Text>
//       </View>
//     </View>
//   );
// }

// // ── Question Review Card ──

// interface QuestionReviewCardProps {
//   question: MockTestQuestionResult;
//   index: number;
//   total: number;
//   selectedLanguageCode: string;
//   direction: ReturnType<typeof useContentDirection>;
//   isDark: boolean;
//   colors: any;
//   cardBg: string;
//   cardBorder: string;
//   t: ReturnType<typeof useTranslation>["t"];
// }

// function QuestionReviewCard({
//   question: q,
//   index,
//   total,
//   selectedLanguageCode,
//   direction,
//   isDark,
//   colors,
//   cardBg,
//   cardBorder,
//   t,
// }: QuestionReviewCardProps) {
//   const questionText = getLocalizedString(
//     q.question?.question ?? "",
//     q.question?.translations,
//     selectedLanguageCode,
//     ["text", "question"],
//   );
//   const yourAnswerText = getLocalizedString(
//     q.selectedOption?.text ?? "",
//     q.selectedOption?.translations,
//     selectedLanguageCode,
//     ["text"],
//   );
//   const correctAnswerText = getLocalizedString(
//     q.correctOption?.text ?? "",
//     q.correctOption?.translations,
//     selectedLanguageCode,
//     ["text"],
//   );
//   const explanationText = getLocalizedString(
//     q.explanation?.text ?? "",
//     q.explanation?.translations,
//     selectedLanguageCode,
//     ["text", "explanation"],
//   );

//   const questionAssets = sortAssets(q.question?.assets ?? []);

//   return (
//     <View
//       className={`overflow-hidden rounded-2xl border ${cardBorder} ${cardBg}`}
//     >
//       {/* Question header */}
//       <View className="flex-row items-center justify-between px-4 pt-4">
//         <Text className="text-xs font-medium text-gray-500 dark:text-gray-400">
//           {t("mockTest.result.questionOf", {
//             current: index + 1,
//             total,
//           })}
//         </Text>
//         <View className="flex-row items-center gap-2">
//           {!q.isCorrect && (
//             <MaterialCommunityIcons
//               name="close-circle"
//               size={22}
//               color="#EF4444"
//             />
//           )}
//           {q.isCorrect && (
//             <MaterialCommunityIcons
//               name="check-circle"
//               size={22}
//               color="#10B981"
//             />
//           )}
//         </View>
//       </View>

//       {/* Question assets */}
//       {questionAssets.length > 0 && (
//         <View className="px-4 pt-3">
//           <AssetRenderer assets={questionAssets} />
//         </View>
//       )}

//       {/* Question text */}
//       <Text
//         className="px-4 pb-3 pt-2 text-base font-bold text-gray-900 dark:text-white"
//         style={{
//           textAlign: direction.textAlign,
//           writingDirection: direction.writingDirection,
//         }}
//       >
//         {questionText}
//       </Text>

//       {/* Your Answer + Correct Answer side by side */}
//       <View className="flex-row gap-2 px-4 pb-3">
//         {/* Your Answer */}
//         <View
//           className={`flex-1 rounded-lg border-t-2 p-3 ${
//             q.isCorrect
//               ? "border-t-green-500 bg-green-500/10"
//               : "border-t-red-500 bg-red-500/10"
//           }`}
//         >
//           <View className="mb-1 flex-row items-center justify-between">
//             <Text className="text-xs font-bold text-gray-500 dark:text-gray-400">
//               {t("mockTest.result.yourAnswer")}
//             </Text>
//             <MaterialCommunityIcons
//               name={q.isCorrect ? "check" : "close"}
//               size={14}
//               color={q.isCorrect ? "#10B981" : "#EF4444"}
//             />
//           </View>
//           {q.selectedOption?.asset?.url && (
//             <View className="mb-1">
//               <AssetRenderer
//                 assets={[
//                   {
//                     url: q.selectedOption.asset.url,
//                     type: q.selectedOption.asset.type,
//                     caption: q.selectedOption.asset.caption,
//                     alt: q.selectedOption.asset.alt,
//                     order: 0,
//                   },
//                 ]}
//               />
//             </View>
//           )}
//           <Text
//             className={`text-sm font-medium ${
//               q.isCorrect
//                 ? "text-green-700 dark:text-green-400"
//                 : "text-red-600 dark:text-red-400"
//             }`}
//             style={{
//               textAlign: direction.textAlign,
//               writingDirection: direction.writingDirection,
//             }}
//           >
//             {yourAnswerText}
//           </Text>
//         </View>

//         {/* Correct Answer */}
//         {!q.isCorrect && (
//           <View className="flex-1 rounded-lg border-t-2 border-t-green-500 bg-green-500/10 p-3">
//             <View className="mb-1 flex-row items-center justify-between">
//               <Text className="text-xs font-bold text-gray-500 dark:text-gray-400">
//                 {t("mockTest.result.correctAnswer")}
//               </Text>
//               <MaterialCommunityIcons
//                 name="check"
//                 size={14}
//                 color="#10B981"
//               />
//             </View>
//             {q.correctOption?.asset?.url && (
//               <View className="mb-1">
//                 <AssetRenderer
//                   assets={[
//                     {
//                       url: q.correctOption.asset.url,
//                       type: q.correctOption.asset.type ?? "image",
//                       caption: q.correctOption.asset.caption ?? "",
//                       alt: q.correctOption.asset.alt ?? "",
//                       order: 0,
//                     },
//                   ]}
//                 />
//               </View>
//             )}
//             <Text
//               className="text-sm font-medium text-green-700 dark:text-green-400"
//               style={{
//                 textAlign: direction.textAlign,
//                 writingDirection: direction.writingDirection,
//               }}
//             >
//               {correctAnswerText}
//             </Text>
//           </View>
//         )}
//       </View>

//       {/* Explanation */}
//       {explanationText ? (
//         <View
//           className={`mx-4 mb-4 rounded-lg p-3 ${
//             isDark ? "bg-slate-700" : "bg-gray-100"
//           }`}
//         >
//           <Text className="mb-1 text-xs font-bold text-gray-500 dark:text-gray-400">
//             {t("mockTest.result.explanation")}
//           </Text>
//           <RenderHtml
//             contentWidth={SCREEN_WIDTH - 80}
//             source={{ html: explanationText }}
//             baseStyle={{
//               color: isDark ? "#CBD5E1" : "#374151",
//               fontSize: Math.round(15 * (SCREEN_WIDTH >= 768 ? 1.3 : 1)),
//               lineHeight: Math.round(24 * (SCREEN_WIDTH >= 768 ? 1.3 : 1)),
//               textAlign: direction.textAlign as any,
//               writingDirection: direction.writingDirection,
//             }}
//             tagsStyles={{
//               p: { marginVertical: 2 },
//               a: { color: brandColors.primary },
//             }}
//           />
//           {/* Explanation assets */}
//           {(q.explanation?.assets?.length ?? 0) > 0 && (
//             <View className="mt-2">
//               <AssetRenderer assets={sortAssets(q.explanation.assets ?? [])} />
//             </View>
//           )}
//         </View>
//       ) : null}
//     </View>
//   );
// }




import { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RouteProp } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import RenderHtml from "react-native-render-html";

import { AppScreen } from "@/components/common";
import { AssetRenderer } from "@/components/revision";
import { LanguageSwitcher } from "@/components/language-switcher";

import { useResolvedTheme } from "@/hooks/useResolvedTheme";
import { useContentDirection } from "@/hooks/useContentDirection";
import { useHomeLanguages } from "@/hooks/useHomeLanguages";

import { useLanguageStore } from "@/store/language";

import { fetchMockTestResults } from "@/api/mock-test";
import { sortAssets, getBilingualText } from "@/utils/content-utils";
import { sanitizeHtml } from "@/utils/html-utils";
import { useShowOriginalAndTranslationStore } from "@/store/app";
import { brandColors } from "@/config";

import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
import type {
  SubmitMockTestAnswersResponse,
  MockTestQuestionResult,
} from "@/types/mock-test";
import type { LanguageInfo } from "@/types";

type NavProp = NativeStackNavigationProp<
  HomeStackParamList,
  "MockTestResultsScreen"
>;

type ResultsRoute = RouteProp<HomeStackParamList, "MockTestResultsScreen">;

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const getLocalizedString = (
  fallback: string,
  translations: Record<string, any> | undefined,
  lang: string,
  keys: string[] = ["text"],
): string => {
  if (!lang || !translations?.[lang]) return fallback;

  const translated = translations[lang];

  for (const key of keys) {
    if (typeof translated?.[key] === "string" && translated[key].trim()) {
      return translated[key];
    }
  }

  return fallback;
};

const formatTime = (totalSeconds: number): string => {
  const m = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const s = (totalSeconds % 60).toString().padStart(2, "0");

  return `${m}:${s}`;
};

const safeAccuracy = (correct: number, total: number): number => {
  if (!total || total <= 0) return 0;
  return (correct / total) * 100;
};

type ResultsHeaderProps = {
  title: string;
  subtitle: string;
  passed: boolean;
  direction: ReturnType<typeof useContentDirection>;
  onBack: () => void;
  onHistory: () => void;
  backLabel: string;
  historyLabel: string;
};

function ResultsHeader({
  title,
  subtitle,
  passed,
  direction,
  onBack,
  onHistory,
  backLabel,
  historyLabel,
}: ResultsHeaderProps) {
  const statusColor = passed ? "#10B981" : "#EF4444";
  const icon = passed ? "check-circle" : "close-circle";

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
            Life in the UK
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

          <Text
            className="mt-2 text-sm leading-6 text-white/80"
            numberOfLines={2}
            style={{
              textAlign: direction.textAlign,
              writingDirection: direction.writingDirection,
            }}
          >
            {subtitle}
          </Text>
        </View>

        <TouchableOpacity
          onPress={onHistory}
          activeOpacity={0.85}
          className="h-12 min-w-12 items-center justify-center rounded-2xl bg-white px-3"
          accessibilityRole="button"
          accessibilityLabel={historyLabel}
        >
          <MaterialCommunityIcons
            name="clipboard-text-outline"
            size={21}
            color={brandColors.primary}
          />
          <Text className="mt-0.5 text-[10px] font-extrabold text-brand-primary">
            {historyLabel}
          </Text>
        </TouchableOpacity>
      </View>

      {/* <View className="mt-5 rounded-3xl bg-white/15 p-4">
        <View
          className="items-center justify-between"
          style={{ flexDirection: direction.rowDirection }}
        >
          <View>
            <Text
              className="text-xs font-bold uppercase tracking-wide text-white/70"
              style={{
                textAlign: direction.textAlign,
                writingDirection: direction.writingDirection,
              }}
            >
              {subtitle}
            </Text>

            <Text
              className="mt-1 text-3xl font-extrabold text-white"
              style={{
                textAlign: direction.textAlign,
                writingDirection: direction.writingDirection,
              }}
            >
              {title}
            </Text>
          </View>

          <View
            className="h-14 w-14 items-center justify-center rounded-3xl"
            style={{ backgroundColor: `${statusColor}22` }}
          >
            <MaterialCommunityIcons name={icon} size={34} color="white" />
          </View>
        </View>
      </View> */}
    </View>
  );
}

type ResultStatCardProps = {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  label: string;
  value: string;
  tone?: "success" | "danger" | "neutral";
  direction: ReturnType<typeof useContentDirection>;
};

function ResultStatCard({
  icon,
  label,
  value,
  tone = "neutral",
  direction,
}: ResultStatCardProps) {
  const iconColor =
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
          <MaterialCommunityIcons name={icon} size={21} color={iconColor} />
        </View>

        <Text
          className="flex-1 text-xs font-bold uppercase tracking-wide text-gray-400"
          numberOfLines={2}
          style={{
            textAlign: direction.textAlign,
            writingDirection: direction.writingDirection,
          }}
        >
          {label}
        </Text>
      </View>

      <Text
        className="mt-3 text-2xl font-extrabold text-gray-950 dark:text-white"
        style={{
          textAlign: direction.textAlign,
          writingDirection: direction.writingDirection,
        }}
      >
        {value}
      </Text>
    </View>
  );
}

type FilterButtonProps = {
  label: string;
  active: boolean;
  tone: "primary" | "danger";
  onPress: () => void;
};

function FilterButton({ label, active, tone, onPress }: FilterButtonProps) {
  const activeColor = tone === "danger" ? "#EF4444" : brandColors.primary;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      className="rounded-2xl px-3 py-2"
      style={{
        backgroundColor: active ? `${activeColor}18` : "transparent",
      }}
    >
      <View className="flex-row items-center">
        <View
          className="mr-1.5 h-4 w-4 items-center justify-center rounded-full border-2"
          style={{
            borderColor: active ? activeColor : "#9CA3AF",
          }}
        >
          {active && (
            <View
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: activeColor }}
            />
          )}
        </View>

        <Text
          className="text-xs font-extrabold"
          style={{ color: active ? activeColor : "#6B7280" }}
        >
          {label}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

type NavButtonProps = {
  label: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  disabled: boolean;
  onPress: () => void;
  direction: ReturnType<typeof useContentDirection>;
  iconPosition: "left" | "right";
};

function NavButton({
  label,
  icon,
  disabled,
  onPress,
  direction,
  iconPosition,
}: NavButtonProps) {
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
      className={`rounded-2xl px-4 py-3 ${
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
        >
          {label}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export function MockTestResultsScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavProp>();
  const route = useRoute<ResultsRoute>();
  const { colors, isDark } = useResolvedTheme();
  const direction = useContentDirection();

  const { languages } = useHomeLanguages();
  const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
  const selectLanguage = useLanguageStore((s) => s.selectLanguage);

  const selectedLanguageCode = useMemo(() => {
    const lang = languages.find((l) => l.id === selectedLanguageId);
    return lang?.code ?? "";
  }, [languages, selectedLanguageId]);

  const showOriginalAndTranslation = useShowOriginalAndTranslationStore(
    (s) => s.showOriginalAndTranslation,
  );

  const params = route.params as
    | { testId?: number; results?: SubmitMockTestAnswersResponse }
    | undefined;

  const passedResults = params?.results;
  const testId = params?.testId;

  const [results, setResults] = useState<SubmitMockTestAnswersResponse | null>(
    passedResults ?? null,
  );
  const [loading, setLoading] = useState(!passedResults);
  const [questionsLoading, setQuestionsLoading] = useState(
    !((passedResults?.results ?? passedResults?.questions ?? []).length),
  );
  const [error, setError] = useState<string | null>(null);
  const [showIncorrectOnly, setShowIncorrectOnly] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const resolvedTestId = useMemo(() => {
    if (testId) return testId;
    if (!passedResults) return null;

    const result = passedResults as any;

    return (
      result?.id ??
      result?.mockTestId ??
      result?.data?.id ??
      result?.data?.mockTestId ??
      null
    );
  }, [testId, passedResults]);

  useEffect(() => {
    if (!resolvedTestId) {
      if (!passedResults) {
        setError(t("mockTest.result.noResults"));
      }

      setLoading(false);
      setQuestionsLoading(false);
      return;
    }

    let cancelled = false;

    const load = async (attempt = 1): Promise<void> => {
      try {
        const data = await fetchMockTestResults(resolvedTestId);

        if (cancelled) return;

        if (data?.questions?.length) {
          setResults(data);
          setQuestionsLoading(false);
        } else if (attempt < 3) {
          await new Promise((resolve) => setTimeout(resolve, 1500 * attempt));

          if (!cancelled) return load(attempt + 1);
        } else {
          setResults((previous) => data ?? previous);
          setQuestionsLoading(false);
        }
      } catch (err: any) {
        if (cancelled) return;

        if (attempt < 3) {
          await new Promise((resolve) => setTimeout(resolve, 1500 * attempt));

          if (!cancelled) return load(attempt + 1);
        }

        if (!passedResults) {
          setError(err?.message ?? t("mockTest.result.loadError"));
        }

        setQuestionsLoading(false);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedTestId]);

  const handleLanguageSelect = useCallback(
    (lang: LanguageInfo) => {
      selectLanguage(lang.id, lang.code, lang.direction);
    },
    [selectLanguage],
  );

  const handleTakeAnother = useCallback(() => {
    navigation.navigate("MockTestStartScreen");
  }, [navigation]);

  const handleBackToDashboard = useCallback(() => {
    navigation.navigate("HomeMain");
  }, [navigation]);

  const handleViewHistory = useCallback(() => {
    navigation.navigate("MockTestHistoryScreen");
  }, [navigation]);

  const filteredQuestions = useMemo(() => {
    if (!results) return [];

    const all = (results.results ?? results.questions ?? []);
    if (showIncorrectOnly) return all.filter((question) => !question.isCorrect);
    return all;
  }, [results, showIncorrectOnly]);

  const handleToggleFilter = useCallback((incorrectOnly: boolean) => {
    setShowIncorrectOnly(incorrectOnly);
    setCurrentQuestionIndex(0);
  }, []);

  if (loading) {
    return (
      <AppScreen edges={["top", "left", "right"]}>
        <View className="flex-1 items-center justify-center bg-gray-50 p-6 dark:bg-black">
          <View className="rounded-[32px] bg-white p-6 dark:bg-gray-900">
            <ActivityIndicator size="large" color={brandColors.primary} />

            <Text className="mt-4 text-center text-base font-semibold text-gray-500 dark:text-gray-400">
              {t("mockTest.common.loading")}
            </Text>
          </View>
        </View>
      </AppScreen>
    );
  }

  if (error || !results) {
    return (
      <AppScreen edges={["top", "left", "right"]}>
        <View className="flex-1 items-center justify-center bg-gray-50 p-6 dark:bg-black">
          <View className="w-full rounded-[32px] bg-white p-6 dark:bg-gray-900">
            <View className="items-center">
              <View className="h-20 w-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                <MaterialCommunityIcons
                  name="alert-circle-outline"
                  size={48}
                  color={colors.textTertiary}
                />
              </View>

              <Text className="mt-5 text-center text-base leading-6 text-gray-500 dark:text-gray-400">
                {error ?? t("mockTest.result.noResults")}
              </Text>

              <TouchableOpacity
                onPress={() => navigation.goBack()}
                className="mt-5 rounded-2xl bg-brand-primary px-6 py-3"
                activeOpacity={0.85}
              >
                <Text className="font-extrabold text-white">
                  {t("mockTest.result.back")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </AppScreen>
    );
  }

  const isPassed = results.passed;
  const heroColor = isPassed ? "#10B981" : "#EF4444";
  const accuracyRate = safeAccuracy(
    results.correctAnswers,
    results.totalQuestions,
  );

  const currentQuestion: MockTestQuestionResult | undefined =
    filteredQuestions[currentQuestionIndex];

  const isFirstQuestion = currentQuestionIndex === 0;
  const isLastQuestion = currentQuestionIndex >= filteredQuestions.length - 1;

  return (
    <AppScreen edges={["top", "left", "right"]}>
      <View className="flex-1 bg-gray-50 dark:bg-black">
        <ResultsHeader
          title={
            isPassed
              ? t("mockTest.result.passed")
              : t("mockTest.result.failed")
          }
          subtitle={t("mockTest.result.scoreLabel", {
            correct: results.correctAnswers,
            total: results.totalQuestions,
          })}
          passed={isPassed}
          direction={direction}
          onBack={() => navigation.goBack()}
          onHistory={handleViewHistory}
          backLabel={t("mockTest.result.back")}
          historyLabel={t("mockTest.result.backToHistory")}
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

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 10, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          style={{ direction: direction.isRTL ? "rtl" : "ltr" }}
        >
          <View className="mt-2 rounded-[32px] bg-white p-5 dark:bg-gray-900">
            <View
              className="items-center justify-between"
              style={{ flexDirection: direction.rowDirection }}
            >
              <View className="flex-1">
                <Text
                  className="text-xs font-bold uppercase tracking-[2px] text-gray-400"
                  style={{
                    textAlign: direction.textAlign,
                    writingDirection: direction.writingDirection,
                  }}
                >
                  {t("mockTest.result.score")}
                </Text>

                <Text
                  className="mt-2 text-4xl font-extrabold"
                  style={{
                    color: heroColor,
                    textAlign: direction.textAlign,
                    writingDirection: direction.writingDirection,
                  }}
                >
                  {results.correctAnswers}
                  <Text className="text-2xl text-gray-400">
                    /{results.totalQuestions}
                  </Text>
                </Text>

                <Text
                  className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400"
                  style={{
                    textAlign: direction.textAlign,
                    writingDirection: direction.writingDirection,
                  }}
                >
                  {isPassed
                    ? t("mockTest.result.passed")
                    : t("mockTest.result.failed")}
                </Text>
              </View>

              <View
                className="h-20 w-20 items-center justify-center rounded-[28px]"
                style={{ backgroundColor: `${heroColor}18` }}
              >
                <MaterialCommunityIcons
                  name={isPassed ? "check-circle" : "close-circle"}
                  size={48}
                  color={heroColor}
                />
              </View>
            </View>
          </View>

          <View className="mt-4">
            <View className="flex-row gap-3">
              <ResultStatCard
                icon="trophy-outline"
                label={t("mockTest.result.score")}
                value={`${results.correctAnswers}/${results.totalQuestions}`}
                tone={isPassed ? "success" : "danger"}
                direction={direction}
              />

              <ResultStatCard
                icon="bullseye-arrow"
                label={t("mockTest.result.accuracy")}
                value={`${accuracyRate.toFixed(1)}%`}
                tone={isPassed ? "success" : "danger"}
                direction={direction}
              />
            </View>

            <View className="mt-3 flex-row gap-3">
              <ResultStatCard
                icon="clock-outline"
                label={t("mockTest.result.timeTaken")}
                value={formatTime(results.timeTakenSeconds ?? 0)}
                direction={direction}
              />

              <ResultStatCard
                icon="check-circle-outline"
                label={t("mockTest.result.passMark")}
                value={`${results.passingScore}`}
                direction={direction}
              />
            </View>
          </View>

          {(results.categoryBreakdown?.length ?? 0) > 0 && (
            <View className="mt-5 rounded-[32px] bg-white p-5 dark:bg-gray-900">
              <TouchableOpacity
                onPress={() => setCategoryOpen((value) => !value)}
                activeOpacity={0.75}
              >
                <View
                  className="items-center justify-between"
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
                      {t("mockTest.result.categoryBreakdown")}
                    </Text>

                    <Text
                      className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400"
                      style={{
                        textAlign: direction.textAlign,
                        writingDirection: direction.writingDirection,
                      }}
                    >
                      {t("mockTest.result.categoryBreakdownSubtitle", {
                        defaultValue: "See how you performed by topic.",
                      })}
                    </Text>
                  </View>

                  <View className="h-10 w-10 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800">
                    <MaterialCommunityIcons
                      name={categoryOpen ? "chevron-up" : "chevron-down"}
                      size={24}
                      color={brandColors.primary}
                    />
                  </View>
                </View>
              </TouchableOpacity>

              {categoryOpen && (
                <View className="mt-4">
                  {(results.categoryBreakdown ?? []).map((category) => {
                    const pct = safeAccuracy(
                      category.correctAnswers,
                      category.totalQuestions,
                    );

                    const barColor =
                      pct >= 80
                        ? "#10B981"
                        : pct >= 60
                          ? "#F59E0B"
                          : "#EF4444";

                    const categoryName = getLocalizedString(
                      category.categoryName,
                      category.translations,
                      selectedLanguageCode,
                      ["name", "categoryName", "text"],
                    );

                    return (
                      <View key={category.categoryId} className="mb-4">
                        <View
                          className="mb-2 items-center justify-between"
                          style={{ flexDirection: direction.rowDirection }}
                        >
                          <Text
                            className="flex-1 text-sm font-bold text-gray-700 dark:text-gray-300"
                            numberOfLines={1}
                            style={{
                              textAlign: direction.textAlign,
                              writingDirection: direction.writingDirection,
                            }}
                          >
                            {categoryName}
                          </Text>

                          <Text
                            className="text-sm font-extrabold"
                            style={{ color: barColor }}
                          >
                            {Math.round(pct)}%
                          </Text>
                        </View>

                        <View className="h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                          <View
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(Math.max(pct, 1), 100)}%`,
                              backgroundColor: barColor,
                            }}
                          />
                        </View>

                        <Text
                          className="mt-1 text-xs text-gray-400"
                          style={{
                            textAlign: direction.textAlign,
                            writingDirection: direction.writingDirection,
                          }}
                        >
                          {category.correctAnswers}/{category.totalQuestions}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          )}

          <View className="mt-6">
            <View
              className="mb-3 items-center justify-between"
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
                  {t("mockTest.result.questionReview")}
                </Text>

                <Text
                  className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400"
                  style={{
                    textAlign: direction.textAlign,
                    writingDirection: direction.writingDirection,
                  }}
                >
                  {t("mockTest.result.questionReviewSubtitle", {
                    defaultValue: "Review each question and learn from mistakes.",
                  })}
                </Text>
              </View>
            </View>

            <View
              className="mb-4 rounded-3xl bg-white p-2 dark:bg-gray-900"
              style={{ flexDirection: direction.rowDirection }}
            >
              <FilterButton
                label={t("mockTest.result.showAll")}
                active={!showIncorrectOnly}
                tone="primary"
                onPress={() => handleToggleFilter(false)}
              />

              <FilterButton
                label={t("mockTest.result.incorrectOnly")}
                active={showIncorrectOnly}
                tone="danger"
                onPress={() => handleToggleFilter(true)}
              />
            </View>

            {questionsLoading && (
              <View className="rounded-[32px] bg-white p-8 dark:bg-gray-900">
                <View className="items-center">
                  <ActivityIndicator size="small" color={brandColors.primary} />

                  <Text className="mt-3 text-center text-sm font-semibold text-gray-500 dark:text-gray-400">
                    {t("mockTest.common.loading")}
                  </Text>
                </View>
              </View>
            )}

            {!questionsLoading &&
              filteredQuestions.length === 0 &&
              showIncorrectOnly && (
                <View className="rounded-[32px] bg-white p-8 dark:bg-gray-900">
                  <View className="items-center">
                    <View className="h-20 w-20 items-center justify-center rounded-full bg-green-500/10">
                      <MaterialCommunityIcons
                        name="check-circle"
                        size={48}
                        color="#10B981"
                      />
                    </View>

                    <Text className="mt-4 text-center text-base font-extrabold text-gray-600 dark:text-gray-300">
                      {t("mockTest.result.allCorrect")}
                    </Text>
                  </View>
                </View>
              )}

            {!questionsLoading && currentQuestion && (
              <QuestionReviewCard
                question={currentQuestion}
                index={currentQuestionIndex}
                total={filteredQuestions.length}
                selectedLanguageCode={selectedLanguageCode}
                direction={direction}
                isDark={isDark}
                t={t}
                showOriginalAndTranslation={showOriginalAndTranslation}
              />
            )}

            {!questionsLoading && filteredQuestions.length > 0 && (
              <View className="mt-4 rounded-[28px] bg-white p-4 dark:bg-gray-900">
                <View className="mb-3 items-center">
                  <View className="rounded-full bg-gray-100 px-4 py-2 dark:bg-gray-800">
                    <Text className="text-sm font-extrabold text-gray-600 dark:text-gray-300">
                      {currentQuestionIndex + 1} / {filteredQuestions.length}
                    </Text>
                  </View>
                </View>

                <View
                  className="w-full items-center justify-between"
                  style={{ flexDirection: direction.rowDirection }}
                >
                  <NavButton
                    label={t("mockTest.screen.previous")}
                    icon={direction.isRTL ? "chevron-right" : "chevron-left"}
                    disabled={isFirstQuestion}
                    onPress={() =>
                      setCurrentQuestionIndex((index) => Math.max(0, index - 1))
                    }
                    direction={direction}
                    iconPosition="left"
                  />

                  <NavButton
                    label={t("mockTest.screen.next")}
                    icon={direction.isRTL ? "chevron-left" : "chevron-right"}
                    disabled={isLastQuestion}
                    onPress={() =>
                      setCurrentQuestionIndex((index) =>
                        Math.min(filteredQuestions.length - 1, index + 1),
                      )
                    }
                    direction={direction}
                    iconPosition="right"
                  />
                </View>
              </View>
            )}
          </View>

          <View className="mt-6 gap-3">
            <TouchableOpacity
              onPress={handleTakeAnother}
              className="rounded-3xl bg-brand-primary py-4"
              activeOpacity={0.85}
              style={{
                shadowColor: brandColors.primary,
                shadowOpacity: 0.2,
                shadowRadius: 14,
                shadowOffset: { width: 0, height: 8 },
                elevation: 4,
              }}
            >
              <Text className="text-center text-base font-extrabold text-white">
                {t("mockTest.result.takeAnotherTest")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleViewHistory}
              className="rounded-3xl bg-white py-4 dark:bg-gray-900"
              activeOpacity={0.85}
            >
              <View className="flex-row items-center justify-center">
                <Text className="text-center text-base font-extrabold text-brand-primary">
                  {t("mockTest.result.backToHistory")}
                </Text>

                <MaterialCommunityIcons
                  name="clipboard-text-outline"
                  size={18}
                  color={brandColors.primary}
                  style={{ marginStart: 6 }}
                />
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </AppScreen>
  );
}

interface QuestionReviewCardProps {
  question: MockTestQuestionResult;
  index: number;
  total: number;
  selectedLanguageCode: string;
  direction: ReturnType<typeof useContentDirection>;
  isDark: boolean;
  t: ReturnType<typeof useTranslation>["t"];
  showOriginalAndTranslation: boolean;
}

function QuestionReviewCard({
  question: q,
  index,
  total,
  selectedLanguageCode,
  direction,
  isDark,
  t,
  showOriginalAndTranslation,
}: QuestionReviewCardProps) {
  // Question text
  const questionOriginal = q.question?.question ?? "";
  const questionTranslated = getLocalizedString(
    questionOriginal,
    q.question?.translations,
    selectedLanguageCode,
    ["text", "question"],
  );
  const { primary: questionPrimary, secondary: questionSecondary } = getBilingualText(
    questionOriginal,
    questionTranslated,
    selectedLanguageCode,
    showOriginalAndTranslation,
  );

  // Your answer
  const selectedOptions = q.selectedOptions ?? (q.selectedOption ? [q.selectedOption] : []);
  const yourAnswerOriginal = selectedOptions.map((o) => o.text ?? "").filter(Boolean).join("; ");
  const yourAnswerTranslated = selectedOptions
    .map((o) => getLocalizedString(o.text ?? "", o.translations, selectedLanguageCode, ["text"]))
    .filter(Boolean)
    .join("; ");
  const { primary: yourAnswerPrimary, secondary: yourAnswerSecondary } = getBilingualText(
    yourAnswerOriginal,
    yourAnswerTranslated,
    selectedLanguageCode,
    showOriginalAndTranslation,
  );

  // Correct answer
  const correctOptions = q.correctOptions ?? (q.correctOption ? [q.correctOption] : []);
  const correctAnswerOriginal = correctOptions.map((o) => o.text ?? "").filter(Boolean).join("; ");
  const correctAnswerTranslated = correctOptions
    .map((o) => getLocalizedString(o.text ?? "", o.translations, selectedLanguageCode, ["text"]))
    .filter(Boolean)
    .join("; ");
  const { primary: correctAnswerPrimary, secondary: correctAnswerSecondary } = getBilingualText(
    correctAnswerOriginal,
    correctAnswerTranslated,
    selectedLanguageCode,
    showOriginalAndTranslation,
  );

  // Explanation
  const explanationOriginal = q.explanation?.text ?? "";
  const explanationTranslated = getLocalizedString(
    explanationOriginal,
    q.explanation?.translations,
    selectedLanguageCode,
    ["text", "explanation"],
  );
  const { primary: explanationPrimary, secondary: explanationSecondary } = getBilingualText(
    explanationOriginal,
    explanationTranslated,
    selectedLanguageCode,
    showOriginalAndTranslation,
  );

  const questionAssets = sortAssets(q.question?.assets ?? []);

  const statusColor = q.isCorrect ? "#10B981" : "#EF4444";

  return (
    <View
      className="overflow-hidden rounded-[32px] bg-white dark:bg-gray-900"
      style={{
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 2,
        borderWidth: 1,
        borderColor: "rgba(148, 163, 184, 0.14)",
      }}
    >
      <View className="p-5">
        <View
          className="items-center justify-between"
          style={{ flexDirection: direction.rowDirection }}
        >
          <View className="rounded-full bg-gray-100 px-3 py-1.5 dark:bg-gray-800">
            <Text className="text-xs font-extrabold text-gray-600 dark:text-gray-300">
              {t("mockTest.result.questionOf", {
                current: index + 1,
                total,
              })}
            </Text>
          </View>

          <View
            className="h-10 w-10 items-center justify-center rounded-2xl"
            style={{ backgroundColor: `${statusColor}18` }}
          >
            <MaterialCommunityIcons
              name={q.isCorrect ? "check-circle" : "close-circle"}
              size={24}
              color={statusColor}
            />
          </View>
        </View>

        {questionAssets.length > 0 && (
          <View className="mt-4 overflow-hidden rounded-2xl">
            <AssetRenderer assets={questionAssets} />
          </View>
        )}

        <Text
          className="mt-4 text-lg font-extrabold leading-7 text-gray-950 dark:text-white"
          style={{
            textAlign: direction.textAlign,
            writingDirection: direction.writingDirection,
          }}
        >
          {questionPrimary}
        </Text>
        {questionSecondary && (
          <Text
            className="mt-1 text-sm italic leading-6 text-gray-500 dark:text-gray-400"
            style={{
              textAlign: direction.textAlign,
              writingDirection: direction.writingDirection,
            }}
          >
            {questionSecondary}
          </Text>
        )}

        <View className="mt-4 gap-3">
          <AnswerBox
            label={t("mockTest.result.yourAnswer")}
            text={yourAnswerPrimary}
            secondaryText={yourAnswerSecondary}
            correct={q.isCorrect}
            direction={direction}
            isDark={isDark}
          />

          {!q.isCorrect && (
            <AnswerBox
              label={t("mockTest.result.correctAnswer")}
              text={correctAnswerPrimary}
              secondaryText={correctAnswerSecondary}
              correct
              direction={direction}
              isDark={isDark}
            />
          )}
        </View>

        {explanationPrimary ? (
          <View className="mt-4 rounded-3xl bg-gray-50 p-4 dark:bg-gray-800">
            <Text
              className="mb-2 text-xs font-extrabold uppercase tracking-wide text-gray-500 dark:text-gray-400"
              style={{
                textAlign: direction.textAlign,
                writingDirection: direction.writingDirection,
              }}
            >
              {t("mockTest.result.explanation")}
            </Text>

            <RenderHtml
              contentWidth={SCREEN_WIDTH - 80}
              source={{ html: explanationPrimary }}
              baseStyle={{
                color: isDark ? "#CBD5E1" : "#374151",
                fontSize: Math.round(15 * (SCREEN_WIDTH >= 768 ? 1.3 : 1)),
                lineHeight: Math.round(24 * (SCREEN_WIDTH >= 768 ? 1.3 : 1)),
                textAlign: direction.textAlign as any,
                writingDirection: direction.writingDirection,
              }}
              tagsStyles={{
                p: { marginVertical: 2 },
                a: { color: brandColors.primary },
              }}
            />
            {explanationSecondary && (
              <Text
                className="mt-2 text-xs italic leading-5 text-gray-500 dark:text-gray-400"
                style={{
                  textAlign: direction.textAlign,
                  writingDirection: direction.writingDirection,
                }}
              >
                {sanitizeHtml(explanationSecondary)}
              </Text>
            )}

            {(q.explanation?.assets?.length ?? 0) > 0 && (
              <View className="mt-3 overflow-hidden rounded-2xl">
                <AssetRenderer
                  assets={sortAssets(q.explanation.assets ?? [])}
                />
              </View>
            )}
          </View>
        ) : null}
      </View>
    </View>
  );
}

type AnswerBoxProps = {
  label: string;
  text: string;
  secondaryText?: string;
  correct: boolean;
  asset?: {
    url: string;
    type?: string;
    caption?: string;
    alt?: string;
  };
  direction: ReturnType<typeof useContentDirection>;
  isDark: boolean;
};

function AnswerBox({ label, text, secondaryText, correct, asset, direction, isDark }: AnswerBoxProps) {
  const color = correct ? "#10B981" : "#EF4444";

  return (
    <View
      className="rounded-3xl p-4"
      style={{ backgroundColor: `${color}12` }}
    >
      <View
        className="mb-2 items-center justify-between"
        style={{ flexDirection: direction.rowDirection }}
      >
        <Text
          className="text-xs font-extrabold uppercase tracking-wide text-gray-500 dark:text-gray-400"
          style={{
            textAlign: direction.textAlign,
            writingDirection: direction.writingDirection,
          }}
        >
          {label}
        </Text>

        <MaterialCommunityIcons
          name={correct ? "check" : "close"}
          size={18}
          color={color}
        />
      </View>

      {asset?.url && (
        <View className="mb-3 overflow-hidden rounded-2xl">
          <AssetRenderer
            assets={[
              {
                url: asset.url,
                type: asset.type ?? "image",
                caption: asset.caption ?? "",
                alt: asset.alt ?? "",
                order: 0,
              },
            ]}
          />
        </View>
      )}

      <Text
        className="text-sm font-bold leading-6"
        style={{
          color,
          textAlign: direction.textAlign,
          writingDirection: direction.writingDirection,
        }}
      >
        {text}
      </Text>
      {secondaryText && (
        <Text
          className="mt-1 text-xs italic leading-5"
          style={{
            color: isDark ? "#9CA3AF" : "#6B7280",
            textAlign: direction.textAlign,
            writingDirection: direction.writingDirection,
          }}
        >
          {secondaryText}
        </Text>
      )}
    </View>
  );
}
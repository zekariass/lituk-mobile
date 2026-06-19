// import { useState, useEffect, useRef, useCallback, useMemo } from "react";
// import {
//   View,
//   Text,
//   ScrollView,
//   TouchableOpacity,
//   Image,
//   Modal,
//   ActivityIndicator,
//   BackHandler,
//   FlatList,
// } from "react-native";
// import { useTranslation } from "react-i18next";
// import { useNavigation, useRoute } from "@react-navigation/native";
// import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
// import type { RouteProp } from "@react-navigation/native";
// import { MaterialCommunityIcons } from "@expo/vector-icons";
// import { AppScreen } from "@/components/common";
// import { AssetRenderer } from "@/components/revision";
// import { LanguageSwitcher } from "@/components/language-switcher";
// import { useResolvedTheme } from "@/hooks/useResolvedTheme";
// import { useContentDirection } from "@/hooks/useContentDirection";
// import { useHomeLanguages } from "@/hooks/useHomeLanguages";
// import { useLanguageStore } from "@/store/language";
// import { useMockTestStore } from "@/store/mock-test";
// import { fetchMockTestQuestions } from "@/api/mock-test";
// import { submitMockTestAnswers } from "@/api/mock-test";
// import { sortAssets } from "@/utils/content-utils";
// import { getAssetUrl } from "@/utils/asset-url";
// import { brandColors } from "@/config";
// import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
// import type {
//   MockTestQuestionDetail,
//   SubmitMockTestAnswersRequest,
// } from "@/types/mock-test";
// import type { LanguageInfo } from "@/types";

// type NavProp = NativeStackNavigationProp<HomeStackParamList, "MockTestScreen">;
// type MockTestRoute = RouteProp<HomeStackParamList, "MockTestScreen">;

// // ── Localized text helpers ──

// const getQuestionText = (question: MockTestQuestionDetail, lang: string): string => {
//   const original = question.questionText || "";
//   if (!lang || !question.translations?.[lang]) return original;
//   const t = question.translations[lang];
//   return t?.text || t?.question || original;
// };

// const getOptionText = (option: { text: string; translations: Record<string, any> }, lang: string): string => {
//   const original = option.text || "";
//   if (!lang || !option.translations?.[lang]) return original;
//   const t = option.translations[lang];
//   return t?.text || original;
// };

// const formatTime = (seconds: number): string => {
//   const m = Math.floor(seconds / 60).toString().padStart(2, "0");
//   const s = (seconds % 60).toString().padStart(2, "0");
//   return `${m}:${s}`;
// };

// export function MockTestScreen() {
//   const { t } = useTranslation();
//   const navigation = useNavigation<NavProp>();
//   const route = useRoute<MockTestRoute>();
//   const { colors, isDark } = useResolvedTheme();
//   const direction = useContentDirection();

//   const { languages } = useHomeLanguages();
//   const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
//   const selectLanguage = useLanguageStore((s) => s.selectLanguage);
//   const contentDirection = useLanguageStore((s) => s.contentDirection);

//   const selectedLanguageCode = useMemo(() => {
//     const lang = languages.find((l) => l.id === selectedLanguageId);
//     return lang?.code ?? "";
//   }, [languages, selectedLanguageId]);

//   const {
//     testState,
//     initializeTest,
//     updateAnswer,
//     setCurrentQuestion,
//     updateTimeRemaining,
//     clearTest,
//     getAnsweredCount,
//     getProgress,
//     isQuestionAnswered,
//   } = useMockTestStore();

//   const { jurisdictionId, licenceCategoryId } = route.params ?? {};

//   const [loading, setLoading] = useState(true);
//   const [submitting, setSubmitting] = useState(false);
//   const [showSubmitDialog, setShowSubmitDialog] = useState(false);
//   const [showTimeUpDialog, setShowTimeUpDialog] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   const hasSubmittedRef = useRef(false);
//   const dotScrollRef = useRef<FlatList>(null);

//   // ── Derived values ──
//   const currentQuestion = testState?.questions?.[testState.currentQuestionIndex] ?? null;
//   const answeredCount = getAnsweredCount();
//   const totalQuestions = testState?.questions?.length ?? 0;
//   const progress = getProgress();
//   const isLastQuestion = testState
//     ? testState.currentQuestionIndex === (testState.questions?.length ?? 0) - 1
//     : false;
//   const isLowTime = (testState?.timeRemaining ?? 999) < 300;
//   const unansweredCount = totalQuestions - answeredCount;

//   // ── Load test on mount ──
//   useEffect(() => {
//     const loadTest = async () => {
//       if (!jurisdictionId || !licenceCategoryId) {
//         setError(t("mockTest.screen.invalidParams"));
//         navigation.goBack();
//         return;
//       }

//       if (testState && testState.endTime > Date.now()) {
//         setLoading(false);
//         return;
//       }

//       if (testState && testState.endTime <= Date.now()) {
//         clearTest();
//       }

//       try {
//         const data = await fetchMockTestQuestions(jurisdictionId, licenceCategoryId);
//         initializeTest(data, jurisdictionId, licenceCategoryId);
//         setLoading(false);
//       } catch (err: any) {
//         setError(err?.message ?? t("mockTest.screen.loadError"));
//         setLoading(false);
//       }
//     };

//     loadTest();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // ── Countdown timer ──
//   useEffect(() => {
//     if (!testState?.endTime) return;

//     const interval = setInterval(() => {
//       const now = Date.now();
//       const remaining = Math.max(0, Math.floor((testState.endTime - now) / 1000));
//       updateTimeRemaining(remaining);

//       if (now >= testState.endTime && !hasSubmittedRef.current) {
//         hasSubmittedRef.current = true;
//         clearInterval(interval);
//         handleAutoSubmit();
//       }
//     }, 1000);

//     return () => clearInterval(interval);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [testState?.endTime]);

//   // ── Auto-scroll dots ──
//   useEffect(() => {
//     if (!testState) return;
//     dotScrollRef.current?.scrollToIndex({
//       index: testState.currentQuestionIndex,
//       animated: true,
//       viewPosition: 0.5,
//     });
//   }, [testState?.currentQuestionIndex]);

//   // ── Android back handler ──
//   useEffect(() => {
//     const sub = BackHandler.addEventListener("hardwareBackPress", () => {
//       if (testState && !submitting) {
//         setShowSubmitDialog(true);
//         return true;
//       }
//       return false;
//     });
//     return () => sub.remove();
//   }, [testState, submitting]);

//   // ── Event handlers ──
//   const handleSelectOption = useCallback(
//     (questionId: number, optionId: number) => {
//       updateAnswer(questionId, optionId);
//     },
//     [updateAnswer],
//   );

//   const handlePrevious = useCallback(() => {
//     if (!testState) return;
//     setCurrentQuestion(testState.currentQuestionIndex - 1);
//   }, [testState, setCurrentQuestion]);

//   const handleNext = useCallback(() => {
//     if (!testState || !currentQuestion) return;
//     if (isLastQuestion) {
//       setShowSubmitDialog(true);
//       return;
//     }
//     setCurrentQuestion(testState.currentQuestionIndex + 1);
//   }, [testState, currentQuestion, isLastQuestion, setCurrentQuestion]);

//   const handleDotPress = useCallback(
//     (index: number) => {
//       setCurrentQuestion(index);
//     },
//     [setCurrentQuestion],
//   );

//   const submitTest = useCallback(
//     async (isAutoSubmit = false) => {
//       if (!testState || submitting) return;
//       setSubmitting(true);

//       const timeTakenSeconds = Math.floor(
//         (Date.now() - testState.startTime) / 1000,
//       );
//       const answersArray = Object.values(testState.answers).map((a) => ({
//         questionId: a.questionId,
//         selectedOptionId: a.selectedOptionId,
//         timeTakenSeconds: a.timeTakenSeconds,
//       }));

//       if (answersArray.length === 0 && isAutoSubmit) {
//         clearTest();
//         navigation.navigate("MockTestHistoryScreen");
//         return;
//       }

//       try {
//         const payload: SubmitMockTestAnswersRequest = {
//           jurisdictionId: testState.jurisdictionId,
//           licenceCategoryId: testState.licenceCategoryId,
//           timeTakenSeconds,
//           answers: answersArray,
//         };
//         const result = await submitMockTestAnswers(payload);
//         // The API may return the ID as `id`, `mockTestId`, or nested in `data`
//         const resultData = (result as any)?.data ?? result;
//         const mockTestId =
//           resultData?.id ?? resultData?.mockTestId ?? (result as any)?.mockTestId;
//         clearTest();

//         if (isAutoSubmit) {
//           navigation.navigate("MockTestHistoryScreen");
//         } else {
//           navigation.navigate("MockTestResultsScreen", {
//             testId: mockTestId,
//             results: resultData,
//           });
//         }
//       } catch (err: any) {
//         setError(err?.message ?? t("mockTest.screen.submitError"));
//         setSubmitting(false);
//       }
//     },
//     [testState, submitting, clearTest, navigation, t],
//   );

//   const handleAutoSubmit = useCallback(() => {
//     setShowTimeUpDialog(true);
//     setTimeout(() => {
//       submitTest(true);
//     }, 2000);
//   }, [submitTest]);

//   const handleLanguageSelect = useCallback(
//     (lang: LanguageInfo) => {
//       selectLanguage(lang.id, lang.code, lang.direction);
//     },
//     [selectLanguage],
//   );

//   // ── Loading state ──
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

//   if (!testState || !currentQuestion) {
//     return (
//       <AppScreen>
//         <View className="flex-1 items-center justify-center p-6">
//           <MaterialCommunityIcons
//             name="alert-circle-outline"
//             size={56}
//             color={colors.textTertiary}
//           />
//           <Text className="mt-4 text-center text-base text-gray-500 dark:text-gray-400">
//             {error ?? t("mockTest.screen.loadError")}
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

//   const selectedAnswer = testState.answers[currentQuestion.questionId];
//   const allOptionsHaveAssets = (currentQuestion.options ?? []).every(
//     (o) => o.asset?.url,
//   );

//   if (submitting) {
//     return (
//       <AppScreen>
//         <View className="flex-1 items-center justify-center">
//           <ActivityIndicator size="large" color={brandColors.primary} />
//           <Text className="mt-4 text-lg font-bold text-gray-900 dark:text-white">
//             {t("mockTest.screen.submitting")}
//           </Text>
//           <Text className="mt-2 text-sm text-gray-500 dark:text-gray-400">
//             {t("mockTest.screen.submittingMessage")}
//           </Text>
//         </View>
//       </AppScreen>
//     );
//   }

//   return (
//     <AppScreen>
//       {/* Error Toast */}
//       {error && (
//         <TouchableOpacity
//           onPress={() => setError(null)}
//           className="absolute left-4 right-4 top-2 z-50 flex-row items-center rounded-xl bg-red-500 px-4 py-3"
//         >
//           <MaterialCommunityIcons name="alert-circle" size={18} color="#FFF" />
//           <Text className="ml-2 flex-1 text-sm font-medium text-white">
//             {error}
//           </Text>
//           <MaterialCommunityIcons name="close" size={16} color="#FFF" />
//         </TouchableOpacity>
//       )}

//       {/* Time's Up Overlay */}
//       <Modal visible={showTimeUpDialog} transparent animationType="fade">
//         <View
//           style={{
//             flex: 1,
//             alignItems: "center",
//             justifyContent: "center",
//             backgroundColor: "rgba(0,0,0,0.85)",
//           }}
//         >
//           <MaterialCommunityIcons
//             name="clock-alert-outline"
//             size={64}
//             color={brandColors.primary}
//           />
//           <Text className="mt-4 text-2xl font-extrabold text-white">
//             {t("mockTest.screen.timeUp")}
//           </Text>
//           <Text className="mt-2 text-base text-gray-300">
//             {t("mockTest.screen.timeUpMessage")}
//           </Text>
//           <ActivityIndicator
//             size="large"
//             color={brandColors.primary}
//             style={{ marginTop: 24 }}
//           />
//         </View>
//       </Modal>

//       {/* Submit Confirmation Modal */}
//       <Modal visible={showSubmitDialog} transparent animationType="fade">
//         <View
//           style={{
//             flex: 1,
//             alignItems: "center",
//             justifyContent: "center",
//             backgroundColor: "rgba(0,0,0,0.7)",
//             paddingHorizontal: 24,
//           }}
//         >
//           <View
//             className={`w-full rounded-2xl p-6 ${isDark ? "bg-slate-800" : "bg-white"}`}
//           >
//             <Text className="text-xl font-bold text-gray-900 dark:text-white">
//               {t("mockTest.screen.submitConfirmTitle")}
//             </Text>
//             <Text className="mt-2 text-base text-gray-600 dark:text-gray-400">
//               {t("mockTest.screen.submitConfirmMessage", {
//                 answered: answeredCount,
//                 total: totalQuestions,
//               })}
//             </Text>

//             {/* Progress bar */}
//             <View className="mt-4 h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-slate-700">
//               <View
//                 style={{ width: `${progress}%` }}
//                 className="h-full rounded-full bg-brand-primary"
//               />
//             </View>
//             <View className="mt-2 flex-row justify-between">
//               <Text className="text-xs text-green-600">
//                 {answeredCount} {t("mockTest.screen.answered")}
//               </Text>
//               <Text className="text-xs text-gray-500 dark:text-gray-400">
//                 {unansweredCount} {t("mockTest.screen.remaining")}
//               </Text>
//             </View>

//             {unansweredCount > 0 && (
//               <View className="mt-3 flex-row items-center rounded-lg bg-amber-500/10 px-3 py-2">
//                 <MaterialCommunityIcons
//                   name="alert"
//                   size={16}
//                   color="#F59E0B"
//                 />
//                 <Text className="ml-2 text-sm text-amber-700 dark:text-amber-400">
//                   {t("mockTest.screen.unansweredWarning", {
//                     count: unansweredCount,
//                   })}
//                 </Text>
//               </View>
//             )}

//             <View className="mt-5 gap-3">
//               <TouchableOpacity
//                 onPress={() => setShowSubmitDialog(false)}
//                 className="rounded-xl border border-gray-300 py-3 dark:border-slate-600"
//                 activeOpacity={0.8}
//               >
//                 <Text className="text-center font-semibold text-gray-900 dark:text-white">
//                   {t("mockTest.screen.continueTest")}
//                 </Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 onPress={() => {
//                   setShowSubmitDialog(false);
//                   submitTest(false);
//                 }}
//                 disabled={submitting}
//                 className="flex-row items-center justify-center rounded-xl bg-brand-primary py-3"
//                 activeOpacity={0.8}
//               >
//                 {submitting && (
//                   <ActivityIndicator
//                     size="small"
//                     color="#FFF"
//                     style={{ marginRight: 8 }}
//                   />
//                 )}
//                 <Text className="font-bold text-white">
//                   {t("mockTest.screen.submitNow")}
//                 </Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ── Sticky Header ── */}
//       <View className="border-b border-gray-200 px-4 pb-2 pt-2 dark:border-slate-700" style={{ direction: direction.isRTL ? 'rtl' : 'ltr' }}>
//         <View className="flex-row items-center justify-between">
//           {/* Question number */}
//           <View style={{ flexShrink: 0 }}>
//             <Text className="text-xs font-medium text-gray-500 dark:text-gray-400">
//               {t("mockTest.screen.title")}
//             </Text>
//             <Text className="text-lg font-bold text-gray-900 dark:text-white">
//               {t("mockTest.screen.question", {
//                 number: testState.currentQuestionIndex + 1,
//               })}
//             </Text>
//           </View>

//           {/* Category name (wrappable, centered) */}
//           <View style={{ flex: 1, marginHorizontal: 8 }}>
//             <Text
//               className="text-center text-xs font-bold text-brand-primary"
//               style={{
//                 writingDirection: direction.writingDirection,
//               }}
//             >
//               {currentQuestion.categoryName}
//             </Text>
//           </View>

//           {/* Timer + answered counter */}
//           <View className="items-end gap-1" style={{ flexShrink: 0 }}>
//             {/* Answered counter pill */}
//             <View className="flex-row items-center rounded-full bg-green-500/10 px-2.5 py-1">
//               <View className="mr-1.5 h-2 w-2 rounded-full bg-green-500" />
//               <Text className="text-xs font-bold text-green-600 dark:text-green-400">
//                 [{answeredCount}/{totalQuestions}]
//               </Text>
//             </View>
//             {/* Timer */}
//             <View
//               className={`flex-row items-center rounded-lg border px-2.5 py-1 ${
//                 isLowTime
//                   ? "border-red-500 bg-red-500/10"
//                   : "border-gray-300 dark:border-slate-600"
//               }`}
//             >
//               <MaterialCommunityIcons
//                 name="clock-outline"
//                 size={14}
//                 color={isLowTime ? "#EF4444" : brandColors.primary}
//               />
//               <Text
//                 className={`ml-1 text-sm font-bold ${
//                   isLowTime
//                     ? "text-red-500"
//                     : "text-gray-900 dark:text-white"
//                 }`}
//                 style={{ direction: "ltr" }}
//               >
//                 {formatTime(testState.timeRemaining)}
//               </Text>
//             </View>
//           </View>
//         </View>

//         {/* Progress Segment Bar */}
//         <View className="mt-2 flex-row gap-0.5">
//           {(testState.questions ?? []).map((q, idx) => {
//             const isCurrent = idx === testState.currentQuestionIndex;
//             const isAnswered = !!testState.answers[q.questionId];
//             let bgColor = isDark ? "#334155" : "#E2E8F0";
//             if (isCurrent) bgColor = brandColors.primary;
//             else if (isAnswered) bgColor = "#10B981";
//             return (
//               <TouchableOpacity
//                 key={q.questionId}
//                 onPress={() => handleDotPress(idx)}
//                 style={{
//                   flex: 1,
//                   height: 4,
//                   borderRadius: 2,
//                   backgroundColor: bgColor,
//                 }}
//               />
//             );
//           })}
//         </View>
//       </View>

//       {/* ── Sticky Language Switcher (full width) ── */}
//       {languages.length > 0 && (
//         <View style={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 4, direction: direction.isRTL ? 'rtl' : 'ltr' }}>
//           <LanguageSwitcher
//             languages={languages}
//             selectedLanguageId={selectedLanguageId}
//             onSelectLanguage={handleLanguageSelect}
//           />
//         </View>
//       )}

//       {/* ── Question Card ── */}
//       <ScrollView
//         className="flex-1"
//         contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
//         showsVerticalScrollIndicator={false}
//         style={{ direction: direction.isRTL ? 'rtl' : 'ltr' }}
//       >
//         {/* Question Assets (full width — break out of padding) */}
//         {(currentQuestion.assets?.length ?? 0) > 0 && (
//           <View style={{ marginHorizontal: -16, marginTop: 8 }}>
//             <AssetRenderer assets={sortAssets(currentQuestion.assets ?? [])} />
//           </View>
//         )}

//         {/* Question Text */}
//         <Text
//           className="mt-3 text-lg font-bold leading-7 text-gray-900 dark:text-white"
//           style={{
//             textAlign: direction.textAlign,
//             writingDirection: direction.writingDirection,
//           }}
//         >
//           {getQuestionText(currentQuestion, selectedLanguageCode)}
//         </Text>

//         {/* Options */}
//         <View className={`mt-4 ${allOptionsHaveAssets ? "flex-row flex-wrap gap-3" : "gap-3"}`}>
//           {(currentQuestion.options ?? [])
//             .sort((a, b) => a.position - b.position)
//             .map((option, index) => {
//               const optionLabel = String.fromCharCode(65 + index);
//               const isSelected =
//                 selectedAnswer?.selectedOptionId === option.id;
//               const optionUri = option.asset?.url
//                 ? getAssetUrl(option.asset.url)
//                 : null;

//               return (
//                 <TouchableOpacity
//                   key={option.id}
//                   onPress={() =>
//                     handleSelectOption(
//                       currentQuestion.questionId,
//                       option.id,
//                     )
//                   }
//                   className={`rounded-xl border-2 p-3 ${
//                     allOptionsHaveAssets ? "flex-1 min-w-[45%]" : ""
//                   } ${
//                     isSelected
//                       ? "border-brand-primary bg-brand-primary/10"
//                       : isDark
//                         ? "border-slate-600 bg-slate-800"
//                         : "border-gray-200 bg-white"
//                   }`}
//                   activeOpacity={0.7}
//                   style={
//                     allOptionsHaveAssets
//                       ? { flexBasis: "47%", flexGrow: 0 }
//                       : undefined
//                   }
//                 >
//                   <View className="flex-row items-center">
//                     <View
//                       className={`mr-3 h-5 w-5 items-center justify-center rounded-full border-2 ${
//                         isSelected
//                           ? "border-brand-primary bg-brand-primary"
//                           : "border-gray-400 dark:border-gray-500"
//                       }`}
//                     >
//                       {isSelected && (
//                         <View className="h-2 w-2 rounded-full bg-white" />
//                       )}
//                     </View>
//                     <Text
//                       className={`mr-2 text-sm font-bold ${
//                         isSelected
//                           ? "text-brand-primary"
//                           : "text-gray-800 dark:text-gray-200"
//                       }`}
//                     >
//                       {optionLabel}.
//                     </Text>
//                     <View className="flex-1">
//                       {optionUri && (
//                         <View className="mb-2 overflow-hidden rounded-lg bg-gray-100 dark:bg-slate-700" style={{ aspectRatio: 1 }}>
//                           <Image
//                             source={{ uri: optionUri }}
//                             style={{ width: '100%', height: '100%' }}
//                             resizeMode="contain"
//                           />
//                         </View>
//                       )}
//                       <Text
//                         className={`text-sm ${
//                           isSelected
//                             ? "font-bold text-brand-primary"
//                             : "text-gray-800 dark:text-gray-200"
//                         }`}
//                         style={{
//                           textAlign: direction.textAlign,
//                           writingDirection: direction.writingDirection,
//                         }}
//                       >
//                         {getOptionText(option, selectedLanguageCode)}
//                       </Text>
//                     </View>
//                   </View>
//                 </TouchableOpacity>
//               );
//             })}
//         </View>
//       </ScrollView>

//       {/* ── Question Dots + Navigation Row ── */}
//       <View className="border-t border-gray-200 bg-white px-4 pb-2 pt-1 dark:border-slate-700 dark:bg-slate-900" style={{ direction: direction.isRTL ? 'rtl' : 'ltr' }}>
//         {/* Question Dots */}
//         <FlatList
//           ref={dotScrollRef}
//           data={testState.questions ?? []}
//           horizontal
//           showsHorizontalScrollIndicator={false}
//           keyExtractor={(item) => String(item.questionId)}
//           contentContainerStyle={{ gap: 6, paddingVertical: 4 }}
//           onScrollToIndexFailed={() => {}}
//           renderItem={({ item, index }) => {
//             const isCurrent = index === testState.currentQuestionIndex;
//             const isAns = !!testState.answers[item.questionId];
//             let bg = isDark ? "#334155" : "#E2E8F0";
//             let textColor = isDark ? "#94A3B8" : "#64748B";
//             if (isCurrent) {
//               bg = brandColors.primary;
//               textColor = "#FFFFFF";
//             } else if (isAns) {
//               bg = "#10B981";
//               textColor = "#FFFFFF";
//             }
//             return (
//               <TouchableOpacity
//                 onPress={() => handleDotPress(index)}
//                 style={{
//                   width: 28,
//                   height: 28,
//                   borderRadius: 14,
//                   alignItems: "center",
//                   justifyContent: "center",
//                   backgroundColor: bg,
//                 }}
//               >
//                 <Text
//                   style={{
//                     fontSize: 12,
//                     fontWeight: "700",
//                     color: textColor,
//                   }}
//                 >
//                   {index + 1}
//                 </Text>
//               </TouchableOpacity>
//             );
//           }}
//         />

//         {/* Prev | Submit | Next */}
//         <View className="flex-row items-center justify-between gap-2">
//           <TouchableOpacity
//             onPress={handlePrevious}
//             disabled={testState.currentQuestionIndex === 0}
//             className={`flex-row items-center rounded-lg border px-3 py-2.5 ${
//               testState.currentQuestionIndex === 0
//                 ? "border-gray-200 opacity-40 dark:border-slate-700"
//                 : "border-brand-primary"
//             }`}
//             activeOpacity={0.7}
//           >
//             <MaterialCommunityIcons
//               name={direction.isRTL ? "chevron-right" : "chevron-left"}
//               size={18}
//               color={
//                 testState.currentQuestionIndex === 0
//                   ? colors.textTertiary
//                   : brandColors.primary
//               }
//             />
//             <Text
//               className={`text-sm font-semibold ${
//                 testState.currentQuestionIndex === 0
//                   ? "text-gray-400"
//                   : "text-brand-primary"
//               }`}
//             >
//               {t("mockTest.screen.previous")}
//             </Text>
//           </TouchableOpacity>

//           <TouchableOpacity
//             onPress={() => setShowSubmitDialog(true)}
//             className="flex-1 rounded-xl bg-brand-primary py-2.5"
//             activeOpacity={0.8}
//           >
//             <Text className="text-center text-sm font-extrabold text-white">
//               {t("mockTest.screen.submitCount", {
//                 answered: answeredCount,
//                 total: totalQuestions,
//               })}
//             </Text>
//           </TouchableOpacity>

//           <TouchableOpacity
//             onPress={handleNext}
//             disabled={
//               !isQuestionAnswered(currentQuestion.questionId)
//             }
//             className={`flex-row items-center rounded-lg border px-3 py-2.5 ${
//               !isQuestionAnswered(currentQuestion.questionId)
//                 ? "border-gray-200 opacity-40 dark:border-slate-700"
//                 : "border-brand-primary"
//             }`}
//             activeOpacity={0.7}
//           >
//             <Text
//               className={`text-sm font-semibold ${
//                 !isQuestionAnswered(currentQuestion.questionId)
//                   ? "text-gray-400"
//                   : "text-brand-primary"
//               }`}
//             >
//               {isLastQuestion
//                 ? t("mockTest.screen.submit")
//                 : t("mockTest.screen.next")}
//             </Text>
//             <MaterialCommunityIcons
//               name={direction.isRTL ? "chevron-left" : "chevron-right"}
//               size={18}
//               color={
//                 !isQuestionAnswered(currentQuestion.questionId)
//                   ? colors.textTertiary
//                   : brandColors.primary
//               }
//             />
//           </TouchableOpacity>
//         </View>
//       </View>
//     </AppScreen>
//   );
// }



import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  ActivityIndicator,
  BackHandler,
  FlatList,
  Pressable,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RouteProp } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { AppScreen } from "@/components/common";
import { AssetRenderer } from "@/components/revision";
import { LanguageSwitcher } from "@/components/language-switcher";

import { useResolvedTheme } from "@/hooks/useResolvedTheme";
import { useContentDirection } from "@/hooks/useContentDirection";
import { useHomeLanguages } from "@/hooks/useHomeLanguages";
import { useTabletScale } from "@/hooks/useTabletScale";

import { useLanguageStore } from "@/store/language";
import { useMockTestStore } from "@/store/mock-test";

import { fetchMockTestQuestions } from "@/api/mock-test";
import { submitMockTestAnswers } from "@/api/mock-test";

import { sortAssets, getBilingualText } from "@/utils/content-utils";
import { useShowOriginalAndTranslationStore } from "@/store/app";
import { getAssetUrl } from "@/utils/asset-url";
import { brandColors } from "@/config";

import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
import type {
  MockTestQuestionDetail,
  SubmitMockTestAnswersRequest,
} from "@/types/mock-test";
import type { LanguageInfo } from "@/types";

type NavProp = NativeStackNavigationProp<HomeStackParamList, "MockTestScreen">;
type MockTestRoute = RouteProp<HomeStackParamList, "MockTestScreen">;

const getQuestionText = (
  question: MockTestQuestionDetail,
  lang: string,
): string => {
  const original = question.questionText || "";
  if (!lang || !question.translations?.[lang]) return original;

  const translated = question.translations[lang];
  return translated?.text || translated?.question || original;
};

const getOptionText = (
  option: { text: string; translations: Record<string, any> },
  lang: string,
): string => {
  const original = option.text || "";
  if (!lang || !option.translations?.[lang]) return original;

  const translated = option.translations[lang];
  return translated?.text || original;
};

const formatTime = (seconds: number): string => {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
};

type TestHeaderProps = {
  title: string;
  categoryName?: string;
  questionNumber: number;
  totalQuestions: number;
  answeredCount: number;
  timeRemaining: number;
  isLowTime: boolean;
  direction: ReturnType<typeof useContentDirection>;
  onSubmitPress: () => void;
};

function TestHeader({
  title,
  categoryName,
  questionNumber,
  totalQuestions,
  answeredCount,
  timeRemaining,
  isLowTime,
  direction,
  onSubmitPress,
}: TestHeaderProps) {
  const { scaledFontSize } = useTabletScale();
  return (
    <View
      className="overflow-hidden rounded-b-[0px] px-5 pb-2 pt-3"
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
        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
          <MaterialCommunityIcons
            name="clipboard-check-outline"
            size={26}
            color="white"
          />
        </View>

        <View className="mx-3 flex-1 items-center">
          <Text
            className="text-xl font-bold uppercase tracking-[2px] text-white/80"
            style={{
              fontSize: scaledFontSize(20),
              textAlign: direction.textAlign,
              writingDirection: direction.writingDirection,
            }}
          >
            {title}
          </Text>

          {/* <Text
            className="mt-1 text-xl font-extrabold text-white"
            numberOfLines={1}
            style={{
              textAlign: direction.textAlign,
              writingDirection: direction.writingDirection,
            }}
          >
            {categoryName}
          </Text> */}
        </View>

        <Pressable
          onPress={onSubmitPress}
          className="h-12 min-w-12 items-center justify-center rounded-2xl bg-white px-3"
        >
          <Text
            className="text-xs font-extrabold text-brand-primary"
            style={{ fontSize: scaledFontSize(12) }}
          >
            {answeredCount}/{totalQuestions}
          </Text>
        </Pressable>
      </View>

      <View className="mt-5 rounded-3xl bg-black/25 p-4">
        <View
          className="items-end justify-between"
          style={{ flexDirection: direction.rowDirection }}
        >
          <View>
            <Text
              className="text-xs font-bold uppercase tracking-wide text-white/70"
              style={{ fontSize: scaledFontSize(12), textAlign: direction.textAlign }}
            >
              Question
            </Text>

            <Text
              className="mt-1 text-3xl font-extrabold text-white"
              style={{ fontSize: scaledFontSize(30) }}
            >
              {questionNumber}
              <Text
                className="text-lg text-white/65"
                style={{ fontSize: scaledFontSize(18) }}
              >
                {" "}/ {totalQuestions}
              </Text>
            </Text>
          </View>

          <View className="items-end">
            <Text
              className="text-xs font-bold uppercase tracking-wide text-white/70"
              style={{ fontSize: scaledFontSize(12) }}
            >
              Time left
            </Text>

            <View
              className={`mt-1 rounded-2xl px-3 py-2 ${
                isLowTime ? "bg-red-500/90" : "bg-white/15"
              }`}
            >
              <Text
                className="text-xl font-extrabold text-white"
                style={{ fontSize: scaledFontSize(20), direction: "ltr" }}
              >
                {formatTime(timeRemaining)}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

type OptionCardState =
  | "default"
  | "selected"
  | "correct"
  | "incorrect"
  | "revealCorrect";

const optionCardStyles: Record<
  OptionCardState,
  {
    bgClass: string;
    textClass: string;
    labelBgClass: string;
    labelTextClass: string;
    checkBorderClass: string;
    checkBgClass: string;
    icon: keyof typeof MaterialCommunityIcons.glyphMap | null;
    iconColor: string;
    shadowColor: string;
    borderColor: string;
  }
> = {
  default: {
    bgClass: "bg-white dark:bg-gray-900",
    textClass: "font-semibold text-gray-800 dark:text-gray-100",
    labelBgClass: "bg-gray-100 dark:bg-gray-800",
    labelTextClass: "text-gray-700 dark:text-gray-200",
    checkBorderClass: "border-gray-300 dark:border-gray-600",
    checkBgClass: "",
    icon: null,
    iconColor: "",
    shadowColor: "#000",
    borderColor: "transparent",
  },
  selected: {
    bgClass: "bg-brand-primary",
    textClass: "font-extrabold text-white",
    labelBgClass: "bg-white/20",
    labelTextClass: "text-white",
    checkBorderClass: "border-white",
    checkBgClass: "bg-white",
    icon: "check-bold",
    iconColor: brandColors.primary,
    shadowColor: brandColors.primary,
    borderColor: brandColors.primary,
  },
  correct: {
    bgClass: "bg-green-100 dark:bg-green-900/30",
    textClass: "font-extrabold text-green-800 dark:text-green-100",
    labelBgClass: "bg-green-200 dark:bg-green-800",
    labelTextClass: "text-green-900 dark:text-green-100",
    checkBorderClass: "border-green-500",
    checkBgClass: "bg-green-500",
    icon: "check-circle",
    iconColor: "#FFFFFF",
    shadowColor: "#22C55E",
    borderColor: "#22C55E",
  },
  incorrect: {
    bgClass: "bg-red-100 dark:bg-red-900/30",
    textClass: "font-extrabold text-red-800 dark:text-red-100",
    labelBgClass: "bg-red-200 dark:bg-red-800",
    labelTextClass: "text-red-900 dark:text-red-100",
    checkBorderClass: "border-red-500",
    checkBgClass: "bg-red-500",
    icon: "close-circle",
    iconColor: "#FFFFFF",
    shadowColor: "#EF4444",
    borderColor: "#EF4444",
  },
  revealCorrect: {
    bgClass: "bg-green-50 dark:bg-green-900/20",
    textClass: "font-semibold text-green-700 dark:text-green-200",
    labelBgClass: "bg-green-100 dark:bg-green-800",
    labelTextClass: "text-green-800 dark:text-green-100",
    checkBorderClass: "border-green-500",
    checkBgClass: "",
    icon: "check-circle-outline",
    iconColor: "#22C55E",
    shadowColor: "#000",
    borderColor: "#22C55E",
  },
};

type OptionCardProps = {
  label: string;
  text: string;
  secondaryText?: string;
  imageUri: string | null;
  state: OptionCardState;
  allOptionsHaveAssets: boolean;
  direction: ReturnType<typeof useContentDirection>;
  onPress: () => void;
  disabled?: boolean;
};

function OptionCard({
  label,
  text,
  secondaryText,
  imageUri,
  state,
  allOptionsHaveAssets,
  direction,
  onPress,
  disabled,
}: OptionCardProps) {
  const { scaledFontSize } = useTabletScale();
  const styles = optionCardStyles[state];
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.78}
      className={`rounded-3xl p-4 ${
        allOptionsHaveAssets ? "flex-1 min-w-[45%]" : ""
      } ${styles.bgClass}`}
      style={{
        flexBasis: allOptionsHaveAssets ? "47%" : undefined,
        flexGrow: allOptionsHaveAssets ? 0 : undefined,
        shadowColor: styles.shadowColor,
        shadowOpacity: state === "default" ? 0.06 : state === "selected" ? 0.18 : 0.12,
        shadowRadius: state === "selected" ? 14 : 10,
        shadowOffset: { width: 0, height: 6 },
        elevation: state === "selected" || state === "correct" || state === "incorrect" ? 4 : 2,
        borderWidth: 2,
        borderColor: styles.borderColor,
      }}
    >
      <View
        className="items-start"
        style={{ flexDirection: direction.rowDirection }}
      >
        <View
          className={`h-9 w-9 items-center justify-center rounded-2xl ${styles.labelBgClass}`}
        >
          <Text
            className={`text-sm font-extrabold ${styles.labelTextClass}`}
            style={{ fontSize: scaledFontSize(14) }}
          >
            {label}
          </Text>
        </View>

        <View className="mx-3 flex-1">
          {imageUri && (
            <View
              className={`mb-3 overflow-hidden rounded-2xl ${
                state === "default" ? "bg-gray-100 dark:bg-gray-800" : "bg-transparent"
              }`}
              style={{ aspectRatio: 1 }}
            >
              <Image
                source={{ uri: imageUri }}
                style={{ width: "100%", height: "100%" }}
                resizeMode="contain"
              />
            </View>
          )}

          <View style={{ flexDirection: "column" }}>
            <Text
              className={`text-base leading-6 ${styles.textClass}`}
              style={{
                fontSize: scaledFontSize(16),
                textAlign: direction.textAlign,
                writingDirection: direction.writingDirection,
              }}
            >
              {text}
            </Text>
            {secondaryText && (
              <Text
                className={`mt-1 text-sm leading-5 italic opacity-75 ${styles.textClass}`}
                style={{
                  fontSize: scaledFontSize(14),
                  textAlign: direction.textAlign,
                  writingDirection: direction.writingDirection,
                }}
              >
                {secondaryText}
              </Text>
            )}
          </View>
        </View>

        <View
          className={`h-6 w-6 items-center justify-center rounded-full border-2 ${styles.checkBorderClass} ${styles.checkBgClass}`}
        >
          {styles.icon && (
            <MaterialCommunityIcons
              name={styles.icon}
              size={14}
              color={styles.iconColor}
            />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export function MockTestScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavProp>();
  const route = useRoute<MockTestRoute>();
  const { colors, isDark } = useResolvedTheme();
  const direction = useContentDirection();
  const { scaledFontSize } = useTabletScale();

  const { languages } = useHomeLanguages();
  const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
  const selectLanguage = useLanguageStore((s) => s.selectLanguage);

  const selectedLanguageCode = useMemo(() => {
    const lang = languages.find((l) => l.id === selectedLanguageId);
    return lang?.code ?? "";
  }, [languages, selectedLanguageId]);

  const {
    testState,
    initializeTest,
    setAnswerSelections,
    setCurrentQuestion,
    updateTimeRemaining,
    clearTest,
    getAnsweredCount,
    getProgress,
  } = useMockTestStore();

  const { jurisdictionId, licenceCategoryId } = route.params ?? {};

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [showTimeUpDialog, setShowTimeUpDialog] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasSubmittedRef = useRef(false);
  const dotScrollRef = useRef<FlatList>(null);

  const showOriginalAndTranslation = useShowOriginalAndTranslationStore(
    (s) => s.showOriginalAndTranslation,
  );

  const currentQuestion =
    testState?.questions?.[testState.currentQuestionIndex] ?? null;

  const answeredCount = getAnsweredCount();
  const totalQuestions = testState?.questions?.length ?? 0;
  const progress = getProgress();

  const isLastQuestion = testState
    ? testState.currentQuestionIndex === (testState.questions?.length ?? 0) - 1
    : false;

  const isLowTime = (testState?.timeRemaining ?? 999) < 300;
  const unansweredCount = totalQuestions - answeredCount;

  useEffect(() => {
    const loadTest = async () => {
      if (!jurisdictionId || !licenceCategoryId) {
        setError(t("mockTest.screen.invalidParams"));
        navigation.goBack();
        return;
      }

      if (testState && testState.endTime > Date.now()) {
        setLoading(false);
        return;
      }

      if (testState && testState.endTime <= Date.now()) {
        clearTest();
      }

      try {
        const data = await fetchMockTestQuestions(
          jurisdictionId,
          licenceCategoryId,
        );

        initializeTest(data, jurisdictionId, licenceCategoryId);
        setLoading(false);
      } catch (err: any) {
        setError(err?.message ?? t("mockTest.screen.loadError"));
        setLoading(false);
      }
    };

    loadTest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!testState?.endTime) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const remaining = Math.max(
        0,
        Math.floor((testState.endTime - now) / 1000),
      );

      updateTimeRemaining(remaining);

      if (now >= testState.endTime && !hasSubmittedRef.current) {
        hasSubmittedRef.current = true;
        clearInterval(interval);
        handleAutoSubmit();
      }
    }, 1000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testState?.endTime]);

  useEffect(() => {
    if (!testState) return;

    dotScrollRef.current?.scrollToIndex({
      index: testState.currentQuestionIndex,
      animated: true,
      viewPosition: 0.5,
    });
  }, [testState?.currentQuestionIndex]);

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (testState && !submitting) {
        setShowSubmitDialog(true);
        return true;
      }

      return false;
    });

    return () => sub.remove();
  }, [testState, submitting]);

  const handleSelectOption = useCallback(
    (questionId: number, optionId: number) => {
      if (!testState) return;
      const question = testState.questions.find(
        (q) => q.questionId === questionId,
      );
      if (!question) return;

      const correctIds = (question.options ?? [])
        .filter((o) => o.isCorrect)
        .map((o) => o.id)
        .sort((a, b) => a - b);
      const correctCount = correctIds.length;

      if (__DEV__ && correctCount === 0) {
        console.warn(
          `[MockTest] Question ${questionId} has 0 correct options. ` +
            `The backend may not be sending isCorrect on options.`,
        );
      }

      const existing = testState.answers[questionId];
      const currentSelected = existing?.selectedOptionIds ?? [];

      if (correctCount <= 1) {
        // Single correct (or unknown): replace selection (only one option at a time)
        const nextSelected = currentSelected.includes(optionId) ? [] : [optionId];
        setAnswerSelections(questionId, nextSelected);
      } else {
        // Multi correct: toggle, cap at correctCount with FIFO rotation
        const idx = currentSelected.indexOf(optionId);
        let nextSelected: number[];
        if (idx >= 0) {
          // Deselect if already selected
          nextSelected = currentSelected.filter((_, i) => i !== idx);
        } else if (currentSelected.length < correctCount) {
          // Add if under cap
          nextSelected = [...currentSelected, optionId];
        } else {
          // At cap: drop oldest (first) and append new
          nextSelected = [...currentSelected.slice(1), optionId];
        }
        setAnswerSelections(questionId, nextSelected);
      }
    },
    [testState, setAnswerSelections],
  );

  const handlePrevious = useCallback(() => {
    if (!testState) return;

    setCurrentQuestion(testState.currentQuestionIndex - 1);
  }, [testState, setCurrentQuestion]);

  const handleNext = useCallback(() => {
    if (!testState || !currentQuestion) return;

    if (isLastQuestion) {
      setShowSubmitDialog(true);
      return;
    }

    setCurrentQuestion(testState.currentQuestionIndex + 1);
  }, [testState, currentQuestion, isLastQuestion, setCurrentQuestion]);

  const handleDotPress = useCallback(
    (index: number) => {
      setCurrentQuestion(index);
    },
    [setCurrentQuestion],
  );

  const submitTest = useCallback(
    async (isAutoSubmit = false) => {
      if (!testState || submitting) return;

      setSubmitting(true);

      const timeTakenSeconds = Math.floor(
        (Date.now() - testState.startTime) / 1000,
      );

      const answersArray = Object.values(testState.answers).map((a) => ({
        questionId: a.questionId,
        selectedOptionIds: Array.from(new Set(a.selectedOptionIds ?? [])).sort((x, y) => x - y),
        timeTakenSeconds: a.timeTakenSeconds,
      }));

      if (answersArray.length === 0 && isAutoSubmit) {
        clearTest();
        navigation.navigate("MockTestHistoryScreen");
        return;
      }

      try {
        const payload: SubmitMockTestAnswersRequest = {
          jurisdictionId: testState.jurisdictionId,
          licenceCategoryId: testState.licenceCategoryId,
          timeTakenSeconds,
          answers: answersArray,
        };

        const result = await submitMockTestAnswers(payload);

        const resultData = (result as any)?.data ?? result;

        const mockTestId =
          resultData?.id ??
          resultData?.mockTestId ??
          (result as any)?.mockTestId;

        clearTest();

        if (isAutoSubmit) {
          navigation.navigate("MockTestHistoryScreen");
        } else {
          navigation.navigate("MockTestResultsScreen", {
            testId: mockTestId,
            results: resultData,
          });
        }
      } catch (err: any) {
        setError(err?.message ?? t("mockTest.screen.submitError"));
        setSubmitting(false);
      }
    },
    [testState, submitting, clearTest, navigation, t],
  );

  const handleAutoSubmit = useCallback(() => {
    setShowTimeUpDialog(true);

    setTimeout(() => {
      submitTest(true);
    }, 2000);
  }, [submitTest]);

  const handleLanguageSelect = useCallback(
    (lang: LanguageInfo) => {
      selectLanguage(lang.id, lang.code, lang.direction);
    },
    [selectLanguage],
  );

  if (loading) {
    return (
      <AppScreen edges={["top", "left", "right"]}>
        <View className="flex-1 items-center justify-center bg-gray-50 p-6 dark:bg-black">
          <View className="rounded-[32px] bg-white p-6 dark:bg-gray-900">
            <ActivityIndicator size="large" color={brandColors.primary} />

            <Text
              className="mt-4 text-center text-base font-semibold text-gray-500 dark:text-gray-400"
              style={{ fontSize: scaledFontSize(16) }}
            >
              {t("mockTest.common.loading")}
            </Text>
          </View>
        </View>
      </AppScreen>
    );
  }

  if (!testState || !currentQuestion) {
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

              <Text
                className="mt-5 text-center text-base leading-6 text-gray-500 dark:text-gray-400"
                style={{ fontSize: scaledFontSize(16) }}
              >
                {error ?? t("mockTest.screen.loadError")}
              </Text>

              <TouchableOpacity
                onPress={() => navigation.goBack()}
                className="mt-5 rounded-2xl bg-brand-primary px-6 py-3"
                activeOpacity={0.85}
              >
                <Text
                  className="font-extrabold text-white"
                  style={{ fontSize: scaledFontSize(16) }}
                >
                  {t("mockTest.result.back")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </AppScreen>
    );
  }

  const selectedAnswer = testState.answers[currentQuestion.questionId];
  const hasSelectedForCurrent = (selectedAnswer?.selectedOptionIds?.length ?? 0) > 0;

  const correctOptionIds = (currentQuestion.options ?? [])
    .filter((o) => o.isCorrect)
    .map((o) => o.id)
    .sort((a, b) => a - b);
  const correctCount = correctOptionIds.length;
  const selectedCount = selectedAnswer?.selectedOptionIds?.length ?? 0;
  // Mock test behaves like an exam: never reveal correctness or lock options
  const isLocked = false;

  const allOptionsHaveAssets = (currentQuestion.options ?? []).every(
    (option) => option.asset?.url,
  );

  const translatedQuestionText = getQuestionText(currentQuestion, selectedLanguageCode);
  const { primary: questionPrimary, secondary: questionSecondary } = getBilingualText(
    currentQuestion.questionText ?? "",
    translatedQuestionText,
    selectedLanguageCode,
    showOriginalAndTranslation,
  );

  if (submitting) {
    return (
      <AppScreen edges={["top", "left", "right"]}>
        <View className="flex-1 items-center justify-center bg-gray-50 p-6 dark:bg-black">
          <View className="rounded-[32px] bg-white p-6 dark:bg-gray-900">
            <ActivityIndicator size="large" color={brandColors.primary} />

            <Text
              className="mt-4 text-center text-lg font-extrabold text-gray-900 dark:text-white"
              style={{ fontSize: scaledFontSize(18) }}
            >
              {t("mockTest.screen.submitting")}
            </Text>

            <Text
              className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400"
              style={{ fontSize: scaledFontSize(14) }}
            >
              {t("mockTest.screen.submittingMessage")}
            </Text>
          </View>
        </View>
      </AppScreen>
    );
  }

  return (
    <AppScreen edges={["top", "left", "right"]}>
      <View className="flex-1 bg-gray-50 dark:bg-black">
        {error && (
          <TouchableOpacity
            onPress={() => setError(null)}
            className="absolute left-4 right-4 top-3 z-50 rounded-3xl bg-red-500 px-4 py-3"
            activeOpacity={0.9}
          >
            <View
              className="items-center"
              style={{ flexDirection: direction.rowDirection }}
            >
              <MaterialCommunityIcons
                name="alert-circle"
                size={20}
                color="#FFF"
              />

              <Text
                className="mx-2 flex-1 text-sm font-semibold text-white"
                style={{ fontSize: scaledFontSize(14) }}
              >
                {error}
              </Text>

              <MaterialCommunityIcons name="close" size={18} color="#FFF" />
            </View>
          </TouchableOpacity>
        )}

        <Modal visible={showTimeUpDialog} transparent animationType="fade">
          <View className="flex-1 items-center justify-center bg-black/85 px-6">
            <View className="w-full rounded-[32px] bg-white p-7 dark:bg-gray-900">
              <View className="items-center">
                <View className="h-20 w-20 items-center justify-center rounded-full bg-brand-primary/10">
                  <MaterialCommunityIcons
                    name="clock-alert-outline"
                    size={48}
                    color={brandColors.primary}
                  />
                </View>

                <Text
                  className="mt-5 text-center text-2xl font-extrabold text-gray-950 dark:text-white"
                  style={{ fontSize: scaledFontSize(24) }}
                >
                  {t("mockTest.screen.timeUp")}
                </Text>

                <Text
                  className="mt-2 text-center text-base leading-6 text-gray-500 dark:text-gray-400"
                  style={{ fontSize: scaledFontSize(16) }}
                >
                  {t("mockTest.screen.timeUpMessage")}
                </Text>

                <ActivityIndicator
                  size="large"
                  color={brandColors.primary}
                  style={{ marginTop: 24 }}
                />
              </View>
            </View>
          </View>
        </Modal>

        <Modal visible={showSubmitDialog} transparent animationType="fade">
          <View className="flex-1 items-center justify-center bg-black/70 px-6">
            <View className="w-full rounded-[32px] bg-white p-6 dark:bg-gray-900">
              <View className="items-center">
                <View className="h-16 w-16 items-center justify-center rounded-3xl bg-brand-primary/10">
                  <MaterialCommunityIcons
                    name="send-check-outline"
                    size={34}
                    color={brandColors.primary}
                  />
                </View>
              </View>

              <Text
                className="mt-5 text-center text-xl font-extrabold text-gray-950 dark:text-white"
                style={{ fontSize: scaledFontSize(20) }}
              >
                {t("mockTest.screen.submitConfirmTitle")}
              </Text>

              <Text
                className="mt-2 text-center text-base leading-6 text-gray-600 dark:text-gray-400"
                style={{ fontSize: scaledFontSize(16) }}
              >
                {t("mockTest.screen.submitConfirmMessage", {
                  answered: answeredCount,
                  total: totalQuestions,
                })}
              </Text>

              <View className="mt-5 h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                <View
                  style={{ width: `${progress}%` }}
                  className="h-full rounded-full bg-brand-primary"
                />
              </View>

              <View className="mt-3 flex-row justify-between">
                <Text
                  className="text-xs font-bold text-green-600 dark:text-green-400"
                  style={{ fontSize: scaledFontSize(12) }}
                >
                  {answeredCount} {t("mockTest.screen.answered")}
                </Text>

                <Text
                  className="text-xs font-bold text-gray-500 dark:text-gray-400"
                  style={{ fontSize: scaledFontSize(12) }}
                >
                  {unansweredCount} {t("mockTest.screen.remaining")}
                </Text>
              </View>

              {unansweredCount > 0 && (
                <View className="mt-4 rounded-2xl bg-amber-50 p-3 dark:bg-amber-900/20">
                  <View
                    className="items-start"
                    style={{ flexDirection: direction.rowDirection }}
                  >
                    <MaterialCommunityIcons
                      name="alert"
                      size={18}
                      color="#F59E0B"
                    />

                    <Text
                      className="mx-2 flex-1 text-sm font-semibold leading-5 text-amber-700 dark:text-amber-400"
                      style={{ fontSize: scaledFontSize(14) }}
                    >
                      {t("mockTest.screen.unansweredWarning", {
                        count: unansweredCount,
                      })}
                    </Text>
                  </View>
                </View>
              )}

              <View className="mt-6 gap-3">
                <TouchableOpacity
                  onPress={() => setShowSubmitDialog(false)}
                  className="rounded-2xl bg-gray-100 py-4 dark:bg-gray-800"
                  activeOpacity={0.85}
                >
                  <Text
                    className="text-center font-extrabold text-gray-900 dark:text-white"
                    style={{ fontSize: scaledFontSize(16) }}
                  >
                    {t("mockTest.screen.continueTest")}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setShowSubmitDialog(false);
                    submitTest(false);
                  }}
                  disabled={submitting}
                  className="rounded-2xl bg-brand-primary py-4"
                  activeOpacity={0.85}
                >
                  <View className="flex-row items-center justify-center">
                    {submitting && (
                      <ActivityIndicator
                        size="small"
                        color="#FFF"
                        style={{ marginRight: 8 }}
                      />
                    )}

                    <Text
                      className="font-extrabold text-white"
                      style={{ fontSize: scaledFontSize(16) }}
                    >
                      {t("mockTest.screen.submitNow")}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <TestHeader
          title={t("mockTest.screen.title")}
          categoryName={currentQuestion.categoryName}
          questionNumber={testState.currentQuestionIndex + 1}
          totalQuestions={totalQuestions}
          answeredCount={answeredCount}
          timeRemaining={testState.timeRemaining}
          isLowTime={isLowTime}
          direction={direction}
          onSubmitPress={() => setShowSubmitDialog(true)}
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

        <View className="px-5 pb-2">
          <View className="h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
            <View
              className="h-full rounded-full bg-brand-primary"
              style={{ width: `${progress}%` }}
            />
          </View>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 3, paddingBottom: 18 }}
          showsVerticalScrollIndicator={false}
          style={{ direction: direction.isRTL ? "rtl" : "ltr" }}
        >
          <View className="rounded-[32px] bg-white p-5 dark:bg-gray-900">
            {(currentQuestion.assets?.length ?? 0) > 0 && (
              <View className="-mx-5 -mt-5 mb-5 overflow-hidden rounded-t-[32px]">
                <AssetRenderer
                  assets={sortAssets(currentQuestion.assets ?? [])}
                />
              </View>
            )}

            <View
              className="mb-4 items-center justify-between"
              style={{ flexDirection: direction.rowDirection }}
            >
              <View className="rounded-full bg-brand-primary/10 px-3 py-1.5">
                <Text
                  className="text-xs font-extrabold text-brand-primary"
                  style={{ fontSize: scaledFontSize(12) }}
                >
                  {t("mockTest.screen.question", {
                    number: testState.currentQuestionIndex + 1,
                  })}
                </Text>
              </View>

              <View
                className={`rounded-full px-3 py-1.5 ${
                  hasSelectedForCurrent
                    ? "bg-green-500/10"
                    : "bg-gray-100 dark:bg-gray-800"
                }`}
              >
                <Text
                  className={`text-xs font-extrabold ${
                    hasSelectedForCurrent
                      ? "text-green-600 dark:text-green-400"
                      : "text-gray-500 dark:text-gray-400"
                  }`}
                  style={{ fontSize: scaledFontSize(12) }}
                >
                  {hasSelectedForCurrent
                    ? t("mockTest.screen.answered")
                    : t("mockTest.screen.remaining")}
                </Text>
              </View>
            </View>

            <Text
              className="text-xl font-extrabold leading-8 text-gray-950 dark:text-white"
              style={{
                fontSize: scaledFontSize(20),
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
                  fontSize: scaledFontSize(14),
                  textAlign: direction.textAlign,
                  writingDirection: direction.writingDirection,
                }}
              >
                {questionSecondary}
              </Text>
            )}
          </View>

          <View
            className={`mt-4 ${
              allOptionsHaveAssets ? "flex-row flex-wrap gap-3" : "gap-3"
            }`}
          >
            {(currentQuestion.options ?? [])
              .sort((a, b) => a.position - b.position)
              .map((option, index) => {
                const optionLabel = String.fromCharCode(65 + index);
                const isSelected = (selectedAnswer?.selectedOptionIds ?? []).includes(option.id);
                const isCorrect = correctOptionIds.includes(option.id);

                let state: OptionCardState = "default";
                if (!isLocked) {
                  state = isSelected ? "selected" : "default";
                } else {
                  if (isSelected && isCorrect) state = "correct";
                  else if (isSelected && !isCorrect) state = "incorrect";
                  else if (!isSelected && isCorrect) state = "revealCorrect";
                }

                const optionUri = option.asset?.url
                  ? getAssetUrl(option.asset.url)
                  : null;

                const translatedOptionText = getOptionText(option, selectedLanguageCode);
                const { primary: optionPrimary, secondary: optionSecondary } = getBilingualText(
                  option.text ?? "",
                  translatedOptionText,
                  selectedLanguageCode,
                  showOriginalAndTranslation,
                );

                return (
                  <OptionCard
                    key={option.id}
                    label={optionLabel}
                    text={optionPrimary}
                    secondaryText={optionSecondary}
                    imageUri={optionUri}
                    state={state}
                    allOptionsHaveAssets={allOptionsHaveAssets}
                    direction={direction}
                    disabled={isLocked}
                    onPress={() => {
                      if (isLocked) return;
                      handleSelectOption(currentQuestion.questionId, option.id);
                    }}
                  />
                );
              })}
          </View>
        </ScrollView>

        <View className="bg-white px-4 pb-3 pt-2 dark:bg-gray-900">
          <FlatList
            ref={dotScrollRef}
            data={testState.questions ?? []}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => String(item.questionId)}
            contentContainerStyle={{ gap: 8, paddingVertical: 6 }}
            onScrollToIndexFailed={() => {}}
            renderItem={({ item, index }) => {
              const isCurrent = index === testState.currentQuestionIndex;
              const isAns =
                (testState.answers[item.questionId]?.selectedOptionIds?.length ?? 0) > 0;

              let bg = isDark ? "#1F2937" : "#F3F4F6";
              let textColor = isDark ? "#9CA3AF" : "#6B7280";

              if (isCurrent) {
                bg = brandColors.primary;
                textColor = "#FFFFFF";
              } else if (isAns) {
                bg = "#10B981";
                textColor = "#FFFFFF";
              }

              return (
                <TouchableOpacity
                  onPress={() => handleDotPress(index)}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: bg,
                  }}
                  activeOpacity={0.75}
                >
                  <Text
                    style={{
                      fontSize: scaledFontSize(12),
                      fontWeight: "800",
                      color: textColor,
                    }}
                  >
                    {index + 1}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />

          <View
            className="mt-2 items-center gap-2"
            style={{ flexDirection: direction.rowDirection }}
          >
            <TouchableOpacity
              onPress={handlePrevious}
              disabled={testState.currentQuestionIndex === 0}
              className={`rounded-2xl px-4 py-3 ${
                testState.currentQuestionIndex === 0
                  ? "bg-gray-100 opacity-50 dark:bg-gray-800"
                  : "bg-brand-primary/10"
              }`}
              activeOpacity={0.75}
            >
              <View
                className="items-center"
                style={{ flexDirection: direction.rowDirection }}
              >
                <MaterialCommunityIcons
                  name={direction.isRTL ? "chevron-right" : "chevron-left"}
                  size={20}
                  color={
                    testState.currentQuestionIndex === 0
                      ? colors.textTertiary
                      : brandColors.primary
                  }
                />

                <Text
                  className={`text-sm font-extrabold ${
                    testState.currentQuestionIndex === 0
                      ? "text-gray-400"
                      : "text-brand-primary"
                  }`}
                  style={{ fontSize: scaledFontSize(14) }}
                >
                  {t("mockTest.screen.previous")}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowSubmitDialog(true)}
              className="flex-1 rounded-2xl bg-brand-primary px-4 py-3"
              activeOpacity={0.85}
            >
              <Text
                className="text-center text-sm font-extrabold text-white"
                style={{ fontSize: scaledFontSize(14) }}
              >
                {t("mockTest.screen.submitCount", {
                  answered: answeredCount,
                  total: totalQuestions,
                })}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleNext}
              disabled={selectedCount === 0}
              className={`rounded-2xl px-4 py-3 ${
                selectedCount === 0
                  ? "bg-gray-100 opacity-50 dark:bg-gray-800"
                  : "bg-brand-primary/10"
              }`}
              activeOpacity={0.75}
            >
              <View
                className="items-center"
                style={{ flexDirection: direction.rowDirection }}
              >
                <Text
                  className={`text-sm font-extrabold ${
                    selectedCount === 0
                      ? "text-gray-400"
                      : "text-brand-primary"
                  }`}
                  style={{ fontSize: scaledFontSize(14) }}
                >
                  {isLastQuestion
                    ? t("mockTest.screen.submit")
                    : t("mockTest.screen.next")}
                </Text>

                <MaterialCommunityIcons
                  name={direction.isRTL ? "chevron-left" : "chevron-right"}
                  size={20}
                  color={
                    selectedCount === 0
                      ? colors.textTertiary
                      : brandColors.primary
                  }
                />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </AppScreen>
  );
}
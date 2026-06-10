// import { useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   ScrollView,
//   TouchableOpacity,
//   ActivityIndicator,
// } from "react-native";
// import { useNavigation } from "@react-navigation/native";
// import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
// import { useTranslation } from "react-i18next";
// import { MaterialCommunityIcons } from "@expo/vector-icons";
// import { AppScreen } from "@/components/common/AppScreen";
// import { LanguageSwitcher } from "@/components/language-switcher/LanguageSwitcher";
// import { FlaggedQuestionAccordion } from "@/components/revision/FlaggedQuestionAccordion";
// import { useAuthStore } from "@/store/auth";
// import { useFlaggedQuestionsStore } from "@/store/flagged-questions";
// import { useLanguageStore } from "@/store/language";
// import { useHomeLanguages } from "@/hooks/useHomeLanguages";
// import { brandColors } from "@/config";
// import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
// import type { LanguageInfo } from "@/types";

// type NavProp = NativeStackNavigationProp<HomeStackParamList>;

// export function FlaggedQuestionsScreen() {
//   const { t } = useTranslation();
//   const navigation = useNavigation<NavProp>();
//   const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

//   // Language
//   const { languages } = useHomeLanguages();
//   const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
//   const contentDirection = useLanguageStore((s) => s.contentDirection);
//   const selectLanguage = useLanguageStore((s) => s.selectLanguage);

//   // Store
//   const flaggedQuestions = useFlaggedQuestionsStore((s) => s.flaggedQuestions);
//   const loading = useFlaggedQuestionsStore((s) => s.loading);
//   const page = useFlaggedQuestionsStore((s) => s.page);
//   const hasMore = useFlaggedQuestionsStore((s) => s.hasMore);
//   const expandedQuestionId = useFlaggedQuestionsStore(
//     (s) => s.expandedQuestionId,
//   );
//   const setExpandedQuestion = useFlaggedQuestionsStore(
//     (s) => s.setExpandedQuestion,
//   );
//   const fetchFlaggedQuestions = useFlaggedQuestionsStore(
//     (s) => s.fetchFlaggedQuestions,
//   );
//   const reset = useFlaggedQuestionsStore((s) => s.reset);

//   // Auth guard
//   useEffect(() => {
//     if (!isAuthenticated) {
//       navigation.replace("SignInScreen");
//     }
//   }, [isAuthenticated, navigation]);

//   // Initial fetch
//   useEffect(() => {
//     fetchFlaggedQuestions(0);
//   }, [fetchFlaggedQuestions]);

//   // Cleanup on unmount
//   useEffect(() => {
//     return () => {
//       reset();
//     };
//   }, [reset]);

//   const handlePreviousPage = useCallback(() => {
//     if (page > 0) {
//       fetchFlaggedQuestions(page - 1);
//     }
//   }, [page, fetchFlaggedQuestions]);

//   const handleNextPage = useCallback(() => {
//     if (hasMore) {
//       fetchFlaggedQuestions(page + 1);
//     }
//   }, [hasMore, page, fetchFlaggedQuestions]);

//   const handleLanguageSelect = useCallback(
//     (lang: LanguageInfo) => {
//       selectLanguage(lang.id, lang.code, lang.direction);
//     },
//     [selectLanguage],
//   );

//   if (!isAuthenticated) return null;

//   // ── Loading skeleton ──
//   const isInitialLoading = loading && flaggedQuestions.length === 0;

//   return (
//     <AppScreen>
//       {/* ── Sticky header ── */}
//       <View className="border-b border-slate-200 bg-white pb-2 dark:border-slate-700 dark:bg-slate-900">
//         {/* Back button */}
//         <View className="px-4 pt-2">
//           <TouchableOpacity
//             onPress={() => navigation.goBack()}
//             className="flex-row items-center"
//             activeOpacity={0.7}
//             style={{ flexDirection: contentDirection === "rtl" ? "row-reverse" : "row" }}
//           >
//             <MaterialCommunityIcons
//               name={contentDirection === "rtl" ? "chevron-right" : "chevron-left"}
//               size={24}
//               color={brandColors.primary}
//             />
//             <Text className="text-sm font-semibold text-brand-primary" style={{ writingDirection: contentDirection, textAlign: contentDirection === "rtl" ? "right" : "left" }}>
//               {t("flagged.back")}
//             </Text>
//           </TouchableOpacity>
//         </View>

//         {/* Header */}
//         <View className="px-5 pb-1 pt-3">
//           <View className="flex-row items-center">
//             <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl bg-brand-primary/15">
//               <MaterialCommunityIcons
//                 name="flag"
//                 size={22}
//                 color={brandColors.primary}
//               />
//             </View>
//             <View className="flex-1">
//               <Text className="text-xl font-bold text-gray-900 dark:text-white" style={{ writingDirection: contentDirection, textAlign: contentDirection === "rtl" ? "right" : "left" }}>
//                 {t("flagged.title")}
//               </Text>
//               <Text className="text-sm text-gray-500 dark:text-gray-400" style={{ writingDirection: contentDirection, textAlign: contentDirection === "rtl" ? "right" : "left" }}>
//                 {t("flagged.subtitle")}
//               </Text>
//             </View>
//           </View>

//           {/* Language switcher */}
//           {languages.length > 0 && (
//             <View className="mt-3">
//               <LanguageSwitcher
//                 languages={languages}
//                 selectedLanguageId={selectedLanguageId}
//                 onSelectLanguage={handleLanguageSelect}
//               />
//             </View>
//           )}
//         </View>
//       </View>

//       {/* ── Scrollable content ── */}
//       <ScrollView
//         className="flex-1"
//         contentContainerStyle={{ paddingBottom: 32 }}
//         showsVerticalScrollIndicator={false}
//       >
//         {/* Content */}
//         <View className="px-4 pt-2">
//           {isInitialLoading ? (
//             /* Skeleton loading */
//             <View>
//               {[0, 1].map((i) => (
//                 <View
//                   key={i}
//                   className="mb-3 rounded-2xl border border-slate-200 bg-slate-100 p-4 dark:border-slate-700 dark:bg-slate-800"
//                   style={{ opacity: 0.6 }}
//                 >
//                   <View className="flex-row items-center">
//                     <View className="mr-3 h-8 w-8 rounded-full bg-slate-300 dark:bg-slate-600" />
//                     <View className="flex-1">
//                       <View className="mb-2 h-4 w-3/4 rounded bg-slate-300 dark:bg-slate-600" />
//                       <View className="h-3 w-1/2 rounded bg-slate-200 dark:bg-slate-700" />
//                     </View>
//                     <View className="h-5 w-5 rounded bg-slate-300 dark:bg-slate-600" />
//                   </View>
//                 </View>
//               ))}
//             </View>
//           ) : flaggedQuestions.length === 0 && !loading ? (
//             /* Empty state */
//             <View className="items-center px-6 py-16">
//               <View className="mb-4 h-20 w-20 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700">
//                 <MaterialCommunityIcons
//                   name="flag-outline"
//                   size={40}
//                   color="#9CA3AF"
//                 />
//               </View>
//               <Text className="mb-2 text-center text-lg font-bold text-gray-900 dark:text-white">
//                 {t("flagged.emptyTitle")}
//               </Text>
//               <Text className="text-center text-sm leading-5 text-gray-500 dark:text-gray-400">
//                 {t("flagged.emptyDescription")}
//               </Text>
//             </View>
//           ) : (
//             /* Accordion list */
//             <>
//               {flaggedQuestions.map((fq) => (
//                 <FlaggedQuestionAccordion
//                   key={fq.id}
//                   flaggedQuestion={fq}
//                   isExpanded={expandedQuestionId === fq.question.id}
//                   onToggle={() => {
//                     if (expandedQuestionId === fq.question.id) {
//                       setExpandedQuestion(null);
//                     } else {
//                       setExpandedQuestion(fq.question.id);
//                     }
//                   }}
//                 />
//               ))}
//               {/* Page-loading spinner */}
//               {loading && flaggedQuestions.length > 0 && (
//                 <View className="items-center py-4">
//                   <ActivityIndicator
//                     size="small"
//                     color={brandColors.primary}
//                   />
//                 </View>
//               )}
//             </>
//           )}
//         </View>

//         {/* Pagination */}
//         {flaggedQuestions.length > 0 && !loading && (
//           <View className="mt-4 flex-row items-center justify-center gap-4 px-4">
//             <TouchableOpacity
//               onPress={handlePreviousPage}
//               disabled={page === 0 || loading}
//               className="flex-row items-center rounded-lg px-4 py-2"
//               activeOpacity={0.7}
//               style={{
//                 opacity: page === 0 || loading ? 0.4 : 1,
//               }}
//             >
//               <MaterialCommunityIcons
//                 name="chevron-left"
//                 size={20}
//                 color={brandColors.primary}
//               />
//               <Text className="text-sm font-semibold text-brand-primary">
//                 {t("flagged.previous")}
//               </Text>
//             </TouchableOpacity>

//             <Text className="text-sm font-medium text-gray-600 dark:text-gray-300">
//               {t("flagged.pageLabel", { page: page + 1 })}
//             </Text>

//             <TouchableOpacity
//               onPress={handleNextPage}
//               disabled={!hasMore || loading}
//               className="flex-row items-center rounded-lg px-4 py-2"
//               activeOpacity={0.7}
//               style={{
//                 opacity: !hasMore || loading ? 0.4 : 1,
//               }}
//             >
//               <Text className="text-sm font-semibold text-brand-primary">
//                 {t("flagged.next")}
//               </Text>
//               <MaterialCommunityIcons
//                 name="chevron-right"
//                 size={20}
//                 color={brandColors.primary}
//               />
//             </TouchableOpacity>
//           </View>
//         )}
//       </ScrollView>
//     </AppScreen>
//   );
// }





import { useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { AppScreen } from "@/components/common/AppScreen";
import { LanguageSwitcher } from "@/components/language-switcher/LanguageSwitcher";
import { FlaggedQuestionAccordion } from "@/components/revision/FlaggedQuestionAccordion";

import { useAuthStore } from "@/store/auth";
import { useFlaggedQuestionsStore } from "@/store/flagged-questions";
import { useLanguageStore } from "@/store/language";

import { useHomeLanguages } from "@/hooks/useHomeLanguages";
import { brandColors } from "@/config";

import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
import type { LanguageInfo } from "@/types";

type NavProp = NativeStackNavigationProp<HomeStackParamList>;

type HeaderProps = {
  title: string;
  subtitle: string;
  count: number;
  contentDirection: "ltr" | "rtl";
  onBack: () => void;
};

function FlaggedHeader({
  title,
  subtitle,
  count,
  contentDirection,
  onBack,
}: HeaderProps) {
  const isRTL = contentDirection === "rtl";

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
      <View className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-black/20" />
      <View className="absolute -bottom-14 -left-10 h-36 w-36 rounded-full bg-black/20" />

      <View
        className="items-center justify-between"
        style={{ flexDirection: isRTL ? "row-reverse" : "row" }}
      >
        <Pressable
          onPress={onBack}
          className="h-11 min-w-11 items-center justify-center rounded-2xl bg-white/15 px-3"
          accessibilityRole="button"
        >
          <MaterialCommunityIcons
            name={isRTL ? "chevron-right" : "chevron-left"}
            size={22}
            color="white"
          />
        </Pressable>

        <View className="mx-3 flex-1">
          <Text
            className="text-xs font-bold uppercase tracking-[2px] text-white/70"
            style={{
              writingDirection: contentDirection,
              textAlign: isRTL ? "right" : "left",
            }}
          >
            {title}
          </Text>

          {/* <Text
            className="mt-1 text-2xl font-extrabold leading-8 text-white"
            style={{
              writingDirection: contentDirection,
              textAlign: isRTL ? "right" : "left",
            }}
            numberOfLines={2}
          >
            {subtitle}
          </Text> */}
        </View>

        <View className="h-14 w-14 items-center justify-center rounded-3xl bg-white/15">
          <MaterialCommunityIcons name="flag" size={30} color="white" />
        </View>
      </View>

      <View className="mt-5 rounded-3xl bg-gray-900/35 p-4">
        <View
          className="items-center justify-between"
          style={{ flexDirection: isRTL ? "row-reverse" : "row" }}
        >
          <View>
            <Text
              className="text-xs font-semibold uppercase tracking-wide text-white/70"
              style={{
                writingDirection: contentDirection,
                textAlign: isRTL ? "right" : "left",
              }}
            >
              {title}
            </Text>

            <Text
              className="mt-1 text-3xl font-extrabold text-white"
              style={{
                writingDirection: contentDirection,
                textAlign: isRTL ? "right" : "left",
              }}
            >
              {count}
            </Text>
          </View>

          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
            <MaterialCommunityIcons
              name="bookmark-check"
              size={24}
              color="white"
            />
          </View>
        </View>
      </View>
    </View>
  );
}

type PaginationButtonProps = {
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  iconPosition: "left" | "right";
  disabled: boolean;
  onPress: () => void;
  contentDirection: "ltr" | "rtl";
};

function PaginationButton({
  label,
  icon,
  iconPosition,
  disabled,
  onPress,
  contentDirection,
}: PaginationButtonProps) {
  const isRTL = contentDirection === "rtl";

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.75}
      className="flex-1 rounded-2xl bg-white px-4 py-3 dark:bg-gray-900"
      style={{
        opacity: disabled ? 0.45 : 1,
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
      }}
    >
      <View
        className="items-center justify-center"
        style={{
          flexDirection:
            iconPosition === "left"
              ? isRTL
                ? "row-reverse"
                : "row"
              : isRTL
                ? "row"
                : "row-reverse",
        }}
      >
        <MaterialCommunityIcons name={icon} size={20} color={brandColors.primary} />

        <Text
          className="mx-1 text-sm font-extrabold text-brand-primary"
          style={{
            writingDirection: contentDirection,
            textAlign: "center",
          }}
        >
          {label}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

function LoadingSkeleton() {
  return (
    <View>
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          className="mb-3 rounded-3xl bg-white p-4 dark:bg-gray-900"
          style={{
            opacity: 0.65,
            shadowColor: "#000",
            shadowOpacity: 0.05,
            shadowRadius: 10,
            shadowOffset: { width: 0, height: 4 },
            elevation: 2,
          }}
        >
          <View className="flex-row items-center">
            <View className="mr-3 h-11 w-11 rounded-2xl bg-gray-200 dark:bg-gray-800" />

            <View className="flex-1">
              <View className="mb-2 h-4 w-4/5 rounded-full bg-gray-200 dark:bg-gray-800" />
              <View className="h-3 w-1/2 rounded-full bg-gray-100 dark:bg-gray-800" />
            </View>

            <View className="ml-3 h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-800" />
          </View>
        </View>
      ))}
    </View>
  );
}

export function FlaggedQuestionsScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavProp>();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const { languages } = useHomeLanguages();
  const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
  const contentDirection = useLanguageStore((s) => s.contentDirection);
  const selectLanguage = useLanguageStore((s) => s.selectLanguage);

  const flaggedQuestions = useFlaggedQuestionsStore((s) => s.flaggedQuestions);
  const loading = useFlaggedQuestionsStore((s) => s.loading);
  const page = useFlaggedQuestionsStore((s) => s.page);
  const hasMore = useFlaggedQuestionsStore((s) => s.hasMore);

  const expandedQuestionId = useFlaggedQuestionsStore(
    (s) => s.expandedQuestionId,
  );

  const setExpandedQuestion = useFlaggedQuestionsStore(
    (s) => s.setExpandedQuestion,
  );

  const fetchFlaggedQuestions = useFlaggedQuestionsStore(
    (s) => s.fetchFlaggedQuestions,
  );

  const reset = useFlaggedQuestionsStore((s) => s.reset);

  const isRTL = contentDirection === "rtl";

  useEffect(() => {
    if (!isAuthenticated) {
      navigation.replace("SignInScreen");
    }
  }, [isAuthenticated, navigation]);

  useEffect(() => {
    fetchFlaggedQuestions(0);
  }, [fetchFlaggedQuestions]);

  useEffect(() => {
    return () => {
      reset();
    };
  }, [reset]);

  const handlePreviousPage = useCallback(() => {
    if (page > 0) {
      fetchFlaggedQuestions(page - 1);
    }
  }, [page, fetchFlaggedQuestions]);

  const handleNextPage = useCallback(() => {
    if (hasMore) {
      fetchFlaggedQuestions(page + 1);
    }
  }, [hasMore, page, fetchFlaggedQuestions]);

  const handleLanguageSelect = useCallback(
    (lang: LanguageInfo) => {
      selectLanguage(lang.id, lang.code, lang.direction);
    },
    [selectLanguage],
  );

  if (!isAuthenticated) return null;

  const isInitialLoading = loading && flaggedQuestions.length === 0;

  return (
    <AppScreen edges={["top", "left", "right"]}>
      <View className="flex-1 bg-gray-50 dark:bg-black">
        {/* Fixed top header */}
        <FlaggedHeader
          title={t("flagged.title")}
          subtitle={t("flagged.subtitle")}
          count={flaggedQuestions.length}
          contentDirection={contentDirection}
          onBack={() => navigation.goBack()}
        />

        {/* Fixed language switcher */}
        {languages.length > 0 && (
          <View className="px-1 pb-3 pt-4">
            {/* <View className="rounded-3xl bg-white p-4 dark:bg-gray-900">
              <Text
                className="mb-3 text-base font-extrabold text-gray-950 dark:text-white"
                style={{
                  writingDirection: contentDirection,
                  textAlign: isRTL ? "right" : "left",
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

        {/* Scrollable content */}
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: 32,
          }}
          showsVerticalScrollIndicator={false}
          style={{ direction: isRTL ? "rtl" : "ltr" }}
        >
          <View className="pt-2">
            {isInitialLoading ? (
              <LoadingSkeleton />
            ) : flaggedQuestions.length === 0 && !loading ? (
              <View className="mt-4 items-center rounded-[32px] bg-white px-6 py-14 dark:bg-gray-900">
                <View className="mb-5 h-24 w-24 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                  <MaterialCommunityIcons
                    name="flag-outline"
                    size={46}
                    color="#9CA3AF"
                  />
                </View>

                <Text
                  className="mb-2 text-center text-xl font-extrabold text-gray-950 dark:text-white"
                  style={{
                    writingDirection: contentDirection,
                    textAlign: "center",
                  }}
                >
                  {t("flagged.emptyTitle")}
                </Text>

                <Text
                  className="text-center text-sm leading-6 text-gray-500 dark:text-gray-400"
                  style={{
                    writingDirection: contentDirection,
                    textAlign: "center",
                  }}
                >
                  {t("flagged.emptyDescription")}
                </Text>
              </View>
            ) : (
              <>
                {flaggedQuestions.map((fq) => (
                  <FlaggedQuestionAccordion
                    key={fq.id}
                    flaggedQuestion={fq}
                    isExpanded={expandedQuestionId === fq.question.id}
                    onToggle={() => {
                      if (expandedQuestionId === fq.question.id) {
                        setExpandedQuestion(null);
                      } else {
                        setExpandedQuestion(fq.question.id);
                      }
                    }}
                  />
                ))}

                {loading && flaggedQuestions.length > 0 && (
                  <View className="items-center py-5">
                    <View className="rounded-2xl bg-white p-4 dark:bg-gray-900">
                      <ActivityIndicator
                        size="small"
                        color={brandColors.primary}
                      />
                    </View>
                  </View>
                )}
              </>
            )}
          </View>

          {flaggedQuestions.length > 0 && !loading && (
            <View className="mt-5">
              <View className="mb-3 items-center">
                <View className="rounded-full bg-white px-4 py-2 dark:bg-gray-900">
                  <Text
                    className="text-sm font-bold text-gray-600 dark:text-gray-300"
                    style={{
                      writingDirection: contentDirection,
                      textAlign: "center",
                    }}
                  >
                    {t("flagged.pageLabel", { page: page + 1 })}
                  </Text>
                </View>
              </View>

              <View
                className="gap-3"
                style={{ flexDirection: isRTL ? "row-reverse" : "row" }}
              >
                <PaginationButton
                  label={t("flagged.previous")}
                  icon={isRTL ? "chevron-right" : "chevron-left"}
                  iconPosition="left"
                  disabled={page === 0 || loading}
                  onPress={handlePreviousPage}
                  contentDirection={contentDirection}
                />

                <PaginationButton
                  label={t("flagged.next")}
                  icon={isRTL ? "chevron-left" : "chevron-right"}
                  iconPosition="right"
                  disabled={!hasMore || loading}
                  onPress={handleNextPage}
                  contentDirection={contentDirection}
                />
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </AppScreen>
  );
}
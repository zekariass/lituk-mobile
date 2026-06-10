// import { useCallback, useMemo, useState } from "react";
// import { View, Text, ScrollView, RefreshControl } from "react-native";
// import { useTranslation } from "react-i18next";
// import { useNavigation, useRoute, useFocusEffect } from "@react-navigation/native";
// import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
// import type { RouteProp } from "@react-navigation/native";
// import { AppScreen, ErrorState, EmptyState } from "@/components/common";
// import { LanguageSwitcher } from "@/components/language-switcher";
// import {
//   CategoryCard,
//   OverallProgress,
//   UpgradeModal,
//   CategoryListSkeleton,
// } from "@/components/categories";
// import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
// import { useCategories } from "@/hooks/useCategories";
// import { useStartRevisionSession } from "@/hooks/useStartRevisionSession";
// import { useHomeLanguages } from "@/hooks/useHomeLanguages";
// import { useContentDirection } from "@/hooks/useContentDirection";
// import { useSubscriptionStore } from "@/store/subscription";
// import { useLanguageStore } from "@/store/language";
// import { useJurisdictionStore } from "@/store/jurisdiction";
// import { brandColors } from "@/config";
// import { getTranslatedText } from "@/utils/contentTranslation";
// import type { CategoryResponse } from "@/types/category";
// import type { LanguageInfo } from "@/types";

// type CategoriesNavProp = NativeStackNavigationProp<
//   HomeStackParamList,
//   "Categories"
// >;
// type CategoriesRouteProp = RouteProp<HomeStackParamList, "Categories">;

// export function CategoriesScreen() {
//   const { t } = useTranslation();
//   const navigation = useNavigation<CategoriesNavProp>();
//   const route = useRoute<CategoriesRouteProp>();

//   const { licenceCategoryId, parentId, parentName } = route.params;

//   // Stores
//   const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
//   const selectedLanguageCode = useLanguageStore((s) => s.language);
//   const selectLanguage = useLanguageStore((s) => s.selectLanguage);
//   const direction = useContentDirection();
//   const jurisdiction = useJurisdictionStore((s) => s.jurisdiction);

//   // Subscription status — read non-reactively to avoid re-renders while
//   // the screen is frozen behind PaywallScreen (react-native-screens freeze
//   // + Zustand useSyncExternalStore can lose navigation context).
//   const [hasActiveMobileSubscription, setHasActiveMobileSubscription] = useState(
//     () => useSubscriptionStore.getState().isPremium,
//   );

//   // Upgrade modal
//   const [upgradeModalVisible, setUpgradeModalVisible] = useState(false);

//   // Track which category is currently initializing a session
//   const [loadingCategoryId, setLoadingCategoryId] = useState<number | null>(null);

//   // Language data
//   const {
//     languages,
//     isLoading: languagesLoading,
//   } = useHomeLanguages();

//   // Categories data — fetch all for this licence category
//   const {
//     data: categories = [],
//     isLoading,
//     isError,
//     error,
//     refetch,
//     isRefetching,
//   } = useCategories(licenceCategoryId);

//   // Refresh subscription status + categories when screen gains focus
//   useFocusEffect(
//     useCallback(() => {
//       setHasActiveMobileSubscription(useSubscriptionStore.getState().isPremium);
//       refetch();
//     }, [refetch]),
//   );

//   // Filter: show root categories (parentCategoryId === null) or children of parentId
//   const displayedCategories = useMemo(() => {
//     if (parentId != null) {
//       return categories.filter((c) => c.parentCategoryId === parentId);
//     }
//     return categories.filter((c) => c.parentCategoryId === null);
//   }, [categories, parentId]);

//   // Revision session
//   const {
//     startSession,
//     isPending: isStartingSession,
//     isError: isSessionError,
//     error: sessionError,
//     reset: resetSessionError,
//   } = useStartRevisionSession();

//   // ── Handlers ──────────────────────────────────────────────────────────

//   const handleLanguageSelect = useCallback(
//     (lang: LanguageInfo) => {
//       selectLanguage(lang.id, lang.code, lang.direction);
//     },
//     [selectLanguage],
//   );

//   const handleCategoryPress = useCallback(
//     async (category: CategoryResponse) => {
//       const hasSubcategories = (category.subcategories ?? []).length > 0;

//       if (hasSubcategories) {
//         navigation.push("Categories", {
//           licenceCategoryId,
//           parentId: category.id,
//           parentName: getTranslatedText(category, "name", selectedLanguageCode),
//         });
//         return;
//       }

//       // Leaf category — check session state
//       const hasIncomplete = category.hasIncompleteSession === true;
//       const hasCompleted = (category.completedSessionIds ?? []).length > 0;

//       if (hasIncomplete || !hasCompleted) {
//         setLoadingCategoryId(category.id);
//         // Start or resume session, then navigate based on result
//         const data = await startSession({
//           categoryId: category.id,
//           licenceCategoryId,
//           restart: false,
//         });
//         setLoadingCategoryId(null);
//         if (!data) return;

//         if (data.allQuestionsAttempted) {
//           navigation.navigate("PracticeHistoryScreen", {
//             categoryId: category.id,
//             licenceCategoryId,
//           });
//         } else {
//           navigation.navigate("QuestionScreen");
//         }
//       } else {
//         // All sessions complete — navigate directly to history
//         navigation.navigate("PracticeHistoryScreen", {
//           categoryId: category.id,
//           licenceCategoryId,
//         });
//       }
//     },
//     [licenceCategoryId, selectedLanguageCode, navigation, startSession],
//   );

//   const handleLockedPress = useCallback(() => {
//     setUpgradeModalVisible(true);
//   }, []);

//   const handleHistoryPress = useCallback(
//     (category: CategoryResponse) => {
//       const isLocked = (category.isLocked ?? false) && !hasActiveMobileSubscription;
//       if (isLocked) {
//         setUpgradeModalVisible(true);
//         return;
//       }
//       setLoadingCategoryId(category.id);
//       startSession({
//         categoryId: category.id,
//         licenceCategoryId,
//         restart: false,
//       }).then((data) => {
//         setLoadingCategoryId(null);
//         if (!data) return;
//         navigation.navigate("PracticeHistoryScreen", {
//           categoryId: category.id,
//           licenceCategoryId,
//         });
//       });
//     },
//     [licenceCategoryId, navigation, startSession, hasActiveMobileSubscription],
//   );

//   const handleUpgrade = useCallback(() => {
//     setUpgradeModalVisible(false);
//     navigation.navigate("PaywallScreen", {
//       fromCategories: { licenceCategoryId, parentId, parentName },
//     });
//   }, [navigation, licenceCategoryId, parentId, parentName]);

//   const handleRefresh = useCallback(() => {
//     refetch();
//   }, [refetch]);

//   // ── Missing jurisdiction guard ────────────────────────────────────────

//   if (!jurisdiction) {
//     return (
//       <AppScreen>
//         <ErrorState
//           icon="🗺️"
//           title={t("categories.missingJurisdictionTitle")}
//           message={t("categories.missingJurisdictionMessage")}
//           onRetry={() => navigation.goBack()}
//         />
//       </AppScreen>
//     );
//   }

//   // ── Missing licenceCategoryId guard ───────────────────────────────────

//   if (!licenceCategoryId) {
//     return (
//       <AppScreen>
//         <ErrorState
//           icon="📋"
//           title={t("categories.missingLicenceCategoryTitle")}
//           message={t("categories.missingLicenceCategoryMessage")}
//           onRetry={() => navigation.goBack()}
//         />
//       </AppScreen>
//     );
//   }

//   return (
//     <AppScreen>
//       {/* Language Switcher — sticky below header (root level only) */}
//       {!parentId && (
//         <View style={{ paddingHorizontal: 20, paddingTop: 2, paddingBottom: 4 }}>
//           <Text
//             className="mb-2 text-base font-bold text-gray-900 dark:text-white"
//             style={{ textAlign: direction.textAlign }}
//           >
//             {t("home.selectLanguage")}
//           </Text>
//           {languagesLoading ? null : (
//             <LanguageSwitcher
//               languages={languages}
//               selectedLanguageId={selectedLanguageId}
//               onSelectLanguage={handleLanguageSelect}
//             />
//           )}
//         </View>
//       )}

//       <ScrollView
//         className="flex-1"
//         contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
//         showsVerticalScrollIndicator={false}
//         refreshControl={
//           <RefreshControl
//             refreshing={isRefetching}
//             onRefresh={handleRefresh}
//             tintColor={brandColors.primary}
//             colors={[brandColors.primary]}
//           />
//         }
//       >
//         {/* Session error banner */}
//         {isSessionError && (
//           <View className="mt-2 rounded-lg bg-red-50 p-3 dark:bg-red-900/20">
//             <Text
//               className="text-sm text-red-600 dark:text-red-400"
//               style={{ textAlign: direction.textAlign }}
//             >
//               {sessionError?.message ?? t("categories.sessionError")}
//             </Text>
//           </View>
//         )}

//         {/* Overall Progress */}
//         {!isLoading && !isError && displayedCategories.length > 0 && (
//           <View className="mt-2">
//             <OverallProgress categories={displayedCategories} direction={direction} />
//           </View>
//         )}

//         {/* Loading state */}
//         {isLoading && (
//           <View className="mt-2">
//             <CategoryListSkeleton />
//           </View>
//         )}

//         {/* Error state */}
//         {isError && !isLoading && (
//           <ErrorState
//             title={t("categories.fetchError")}
//             message={
//               __DEV__ && error?.message ? error.message : undefined
//             }
//             onRetry={() => refetch()}
//           />
//         )}

//         {/* Empty state */}
//         {!isLoading && !isError && displayedCategories.length === 0 && (
//           <EmptyState
//             icon="📚"
//             title={t("categories.emptyTitle")}
//             message={t("categories.emptyMessage")}
//           />
//         )}

//         {/* Category list */}
//         {!isLoading && !isError && displayedCategories.length > 0 && (
//           <View>
//             {displayedCategories.map((category) => (
//               <CategoryCard
//                 key={category.id}
//                 category={category}
//                 activeLang={selectedLanguageCode}
//                 direction={direction}
//                 hasSubscription={hasActiveMobileSubscription}
//                 isStarting={loadingCategoryId === category.id}
//                 onPress={handleCategoryPress}
//                 onHistoryPress={handleHistoryPress}
//                 onLockedPress={handleLockedPress}
//               />
//             ))}
//           </View>
//         )}
//       </ScrollView>

//       {/* Upgrade Modal */}
//       <UpgradeModal
//         visible={upgradeModalVisible}
//         onClose={() => setUpgradeModalVisible(false)}
//         onUpgrade={handleUpgrade}
//       />
//     </AppScreen>
//   );
// }



// import { useCallback, useMemo, useState } from "react";
// import {
//   View,
//   Text,
//   ScrollView,
//   RefreshControl,
//   Pressable,
// } from "react-native";
// import { useTranslation } from "react-i18next";
// import {
//   useNavigation,
//   useRoute,
//   useFocusEffect,
// } from "@react-navigation/native";
// import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
// import type { RouteProp } from "@react-navigation/native";

// import { AppScreen, ErrorState, EmptyState } from "@/components/common";
// import { LanguageSwitcher } from "@/components/language-switcher";
// import {
//   CategoryCard,
//   OverallProgress,
//   UpgradeModal,
//   CategoryListSkeleton,
// } from "@/components/categories";

// import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
// import { useCategories } from "@/hooks/useCategories";
// import { useStartRevisionSession } from "@/hooks/useStartRevisionSession";
// import { useHomeLanguages } from "@/hooks/useHomeLanguages";
// import { useContentDirection } from "@/hooks/useContentDirection";

// import { useSubscriptionStore } from "@/store/subscription";
// import { useLanguageStore } from "@/store/language";
// import { useJurisdictionStore } from "@/store/jurisdiction";

// import { brandColors } from "@/config";
// import { getTranslatedText } from "@/utils/contentTranslation";

// import type { CategoryResponse } from "@/types/category";
// import type { LanguageInfo } from "@/types";

// type CategoriesNavProp = NativeStackNavigationProp<
//   HomeStackParamList,
//   "Categories"
// >;

// type CategoriesRouteProp = RouteProp<HomeStackParamList, "Categories">;

// type HeaderCardProps = {
//   title: string;
//   subtitle: string;
//   isSubcategory: boolean;
//   onBack?: () => void;
// };

// function HeaderCard({
//   title,
//   subtitle,
//   isSubcategory,
//   onBack,
// }: HeaderCardProps) {
//   return (
//     <View
//       className="mt-3 overflow-hidden rounded-[32px] p-5"
//       style={{
//         backgroundColor: brandColors.primary,
//         shadowColor: brandColors.primary,
//         shadowOpacity: 0.25,
//         shadowRadius: 18,
//         shadowOffset: { width: 0, height: 10 },
//         elevation: 5,
//       }}
//     >
//       <View className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10" />
//       <View className="absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-black/10" />

//       <View className="flex-row items-start justify-between">
//         <View className="flex-1 pr-4">
//           <Text className="text-sm font-bold uppercase tracking-[2px] text-white/75">
//             Life in the UK
//           </Text>

//           <Text className="mt-3 text-3xl font-extrabold leading-9 text-white">
//             {title}
//           </Text>

//           <Text className="mt-3 text-sm leading-6 text-white/80">
//             {subtitle}
//           </Text>
//         </View>

//         <View className="h-16 w-16 items-center justify-center rounded-3xl bg-white/15">
//           <Text className="text-4xl">{isSubcategory ? "📖" : "📚"}</Text>
//         </View>
//       </View>

//       {isSubcategory && onBack && (
//         <Pressable
//           onPress={onBack}
//           className="mt-6 rounded-2xl bg-white px-5 py-4"
//         >
//           <View className="flex-row items-center justify-between">
//             <Text className="text-base font-extrabold text-gray-950">
//               Back to topics
//             </Text>
//             <Text className="text-lg font-bold text-gray-950">←</Text>
//           </View>
//         </Pressable>
//       )}
//     </View>
//   );
// }

// type InfoCardProps = {
//   label: string;
//   value: string;
//   helper: string;
// };

// function InfoCard({ label, value, helper }: InfoCardProps) {
//   return (
//     <View className="flex-1 rounded-3xl bg-white p-4 dark:bg-gray-900">
//       <Text className="text-xs font-semibold uppercase tracking-wide text-gray-400">
//         {label}
//       </Text>

//       <Text className="mt-2 text-2xl font-extrabold text-gray-950 dark:text-white">
//         {value}
//       </Text>

//       <Text className="mt-1 text-xs text-gray-500 dark:text-gray-400">
//         {helper}
//       </Text>
//     </View>
//   );
// }

// export function CategoriesScreen() {
//   const { t } = useTranslation();
//   const navigation = useNavigation<CategoriesNavProp>();
//   const route = useRoute<CategoriesRouteProp>();

//   const { licenceCategoryId, parentId, parentName } = route.params;

//   const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
//   const selectedLanguageCode = useLanguageStore((s) => s.language);
//   const selectLanguage = useLanguageStore((s) => s.selectLanguage);

//   const direction = useContentDirection();
//   const jurisdiction = useJurisdictionStore((s) => s.jurisdiction);

//   const [hasActiveMobileSubscription, setHasActiveMobileSubscription] =
//     useState(() => useSubscriptionStore.getState().isPremium);

//   const [upgradeModalVisible, setUpgradeModalVisible] = useState(false);

//   const [loadingCategoryId, setLoadingCategoryId] = useState<number | null>(
//     null,
//   );

//   const { languages, isLoading: languagesLoading } = useHomeLanguages();

//   const {
//     data: categories = [],
//     isLoading,
//     isError,
//     error,
//     refetch,
//     isRefetching,
//   } = useCategories(licenceCategoryId);

//   useFocusEffect(
//     useCallback(() => {
//       setHasActiveMobileSubscription(useSubscriptionStore.getState().isPremium);
//       refetch();
//     }, [refetch]),
//   );

//   const displayedCategories = useMemo(() => {
//     if (parentId != null) {
//       return categories.filter((c) => c.parentCategoryId === parentId);
//     }

//     return categories.filter((c) => c.parentCategoryId === null);
//   }, [categories, parentId]);

//   const {
//     startSession,
//     isError: isSessionError,
//     error: sessionError,
//   } = useStartRevisionSession();

//   const handleLanguageSelect = useCallback(
//     (lang: LanguageInfo) => {
//       selectLanguage(lang.id, lang.code, lang.direction);
//     },
//     [selectLanguage],
//   );

//   const handleCategoryPress = useCallback(
//     async (category: CategoryResponse) => {
//       const hasSubcategories = (category.subcategories ?? []).length > 0;

//       if (hasSubcategories) {
//         navigation.push("Categories", {
//           licenceCategoryId,
//           parentId: category.id,
//           parentName: getTranslatedText(category, "name", selectedLanguageCode),
//         });
//         return;
//       }

//       const hasIncomplete = category.hasIncompleteSession === true;
//       const hasCompleted = (category.completedSessionIds ?? []).length > 0;

//       if (hasIncomplete || !hasCompleted) {
//         setLoadingCategoryId(category.id);

//         const data = await startSession({
//           categoryId: category.id,
//           licenceCategoryId,
//           restart: false,
//         });

//         setLoadingCategoryId(null);

//         if (!data) return;

//         if (data.allQuestionsAttempted) {
//           navigation.navigate("PracticeHistoryScreen", {
//             categoryId: category.id,
//             licenceCategoryId,
//           });
//         } else {
//           navigation.navigate("QuestionScreen");
//         }

//         return;
//       }

//       navigation.navigate("PracticeHistoryScreen", {
//         categoryId: category.id,
//         licenceCategoryId,
//       });
//     },
//     [licenceCategoryId, selectedLanguageCode, navigation, startSession],
//   );

//   const handleLockedPress = useCallback(() => {
//     setUpgradeModalVisible(true);
//   }, []);

//   const handleHistoryPress = useCallback(
//     (category: CategoryResponse) => {
//       const isLocked =
//         (category.isLocked ?? false) && !hasActiveMobileSubscription;

//       if (isLocked) {
//         setUpgradeModalVisible(true);
//         return;
//       }

//       setLoadingCategoryId(category.id);

//       startSession({
//         categoryId: category.id,
//         licenceCategoryId,
//         restart: false,
//       }).then((data) => {
//         setLoadingCategoryId(null);

//         if (!data) return;

//         navigation.navigate("PracticeHistoryScreen", {
//           categoryId: category.id,
//           licenceCategoryId,
//         });
//       });
//     },
//     [licenceCategoryId, navigation, startSession, hasActiveMobileSubscription],
//   );

//   const handleUpgrade = useCallback(() => {
//     setUpgradeModalVisible(false);

//     navigation.navigate("PaywallScreen", {
//       fromCategories: { licenceCategoryId, parentId, parentName },
//     });
//   }, [navigation, licenceCategoryId, parentId, parentName]);

//   const handleRefresh = useCallback(() => {
//     refetch();
//   }, [refetch]);

//   if (!jurisdiction) {
//     return (
//       <AppScreen>
//         <ErrorState
//           icon="🗺️"
//           title={t("categories.missingJurisdictionTitle")}
//           message={t("categories.missingJurisdictionMessage")}
//           onRetry={() => navigation.goBack()}
//         />
//       </AppScreen>
//     );
//   }

//   if (!licenceCategoryId) {
//     return (
//       <AppScreen>
//         <ErrorState
//           icon="📋"
//           title={t("categories.missingLicenceCategoryTitle")}
//           message={t("categories.missingLicenceCategoryMessage")}
//           onRetry={() => navigation.goBack()}
//         />
//       </AppScreen>
//     );
//   }

//   const isSubcategory = parentId != null;

//   const screenTitle = isSubcategory
//     ? parentName ?? "Topic practice"
//     : "Practise by topic";

//   const screenSubtitle = isSubcategory
//     ? "Choose a lesson and continue building your Life in the UK knowledge."
//     : "Study British values, history, government, law, and everyday life one topic at a time.";

//   return (
//     <AppScreen edges={["top", "left", "right"]}>
//       <View className="flex-1 bg-gray-50 dark:bg-black">
//         {/* Fixed header and language switcher */}
//         <View className="px-0 pb-3">
//           {/* <HeaderCard
//             title={screenTitle}
//             subtitle={screenSubtitle}
//             isSubcategory={isSubcategory}
//             onBack={() => navigation.goBack()}
//           /> */}

//           {!parentId && (
//             <View className="mt-0  bg-white p-4 dark:bg-gray-900">
//               <Text
//                 className="mb-3 text-base font-extrabold text-gray-950 dark:text-white"
//                 style={{ textAlign: direction.textAlign }}
//               >
//                 {/* Choose study language */}
//                 <Text>{t("home.selectLanguage")}</Text>
//               </Text>

//               {languagesLoading ? null : (
//                 <LanguageSwitcher
//                   languages={languages}
//                   selectedLanguageId={selectedLanguageId}
//                   onSelectLanguage={handleLanguageSelect}
//                 />
//               )}
//             </View>
//           )}
//         </View>

//         {/* Scrollable body */}
//         <ScrollView
//           className="flex-1"
//           contentContainerStyle={{ paddingHorizontal: 5, paddingBottom: 28 }}
//           showsVerticalScrollIndicator={false}
//           style={{ direction: direction.isRTL ? "rtl" : "ltr" }}
//           refreshControl={
//             <RefreshControl
//               refreshing={isRefetching}
//               onRefresh={handleRefresh}
//               tintColor={brandColors.primary}
//               colors={[brandColors.primary]}
//             />
//           }
//         >
//           {/* <View className="mt-2 flex-row gap-3">
//             <InfoCard
//               label="Topics"
//               value={`${displayedCategories.length}`}
//               helper={isSubcategory ? "lessons available" : "areas to study"}
//             />

//             <InfoCard
//               label="Mode"
//               value={isSubcategory ? "Learn" : "Revise"}
//               helper="practice anytime"
//             />
//           </View> */}

//           {isSessionError && (
//             <View className="mt-5 rounded-3xl bg-red-50 p-4 dark:bg-red-900/20">
//               <Text
//                 className="text-sm font-semibold text-red-600 dark:text-red-400"
//                 style={{ textAlign: direction.textAlign }}
//               >
//                 {sessionError?.message ?? t("categories.sessionError")}
//               </Text>
//             </View>
//           )}

           

//           {!isLoading && !isError && displayedCategories.length > 0 && (
//             <OverallProgress
//               categories={displayedCategories}
//               direction={direction}
//             />
//           )}

//           <View className="mt-7">
//             <Text
//               className="mb-3 text-lg font-extrabold text-gray-950 dark:text-white"
//               style={{ textAlign: direction.textAlign }}
//             >
//               {isSubcategory ? "Choose a lesson" : "Choose a topic"}
//             </Text>

//             {isLoading && (
//               <View className="rounded-[28px] bg-white p-4 dark:bg-gray-900">
//                 <CategoryListSkeleton />
//               </View>
//             )}

//             {isError && !isLoading && (
//               <View className="rounded-[28px] bg-white p-4 dark:bg-gray-900">
//                 <ErrorState
//                   title={t("categories.fetchError")}
//                   message={
//                     __DEV__ && error?.message ? error.message : undefined
//                   }
//                   onRetry={() => refetch()}
//                 />
//               </View>
//             )}

//             {!isLoading && !isError && displayedCategories.length === 0 && (
//               <View className="rounded-[28px] bg-white p-4 dark:bg-gray-900">
//                 <EmptyState
//                   icon="📚"
//                   title={t("categories.emptyTitle")}
//                   message={t("categories.emptyMessage")}
//                 />
//               </View>
//             )}

//             {!isLoading && !isError && displayedCategories.length > 0 && (
//               <View>
//                 {displayedCategories.map((category) => (
//                   <CategoryCard
//                     key={category.id}
//                     category={category}
//                     activeLang={selectedLanguageCode}
//                     direction={direction}
//                     hasSubscription={hasActiveMobileSubscription}
//                     isStarting={loadingCategoryId === category.id}
//                     onPress={handleCategoryPress}
//                     onHistoryPress={handleHistoryPress}
//                     onLockedPress={handleLockedPress}
//                   />
//                 ))}
//               </View>
//             )}
//           </View>
//         </ScrollView>
//       </View>

//       <UpgradeModal
//         visible={upgradeModalVisible}
//         onClose={() => setUpgradeModalVisible(false)}
//         onUpgrade={handleUpgrade}
//       />
//     </AppScreen>
//   );
// }




import { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  Pressable,
} from "react-native";
import { useTranslation } from "react-i18next";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RouteProp } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { AppScreen, ErrorState, EmptyState } from "@/components/common";
import { LanguageSwitcher } from "@/components/language-switcher";
import {
  CategoryCard,
  OverallProgress,
  UpgradeModal,
  CategoryListSkeleton,
} from "@/components/categories";

import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
import { useCategories } from "@/hooks/useCategories";
import { useStartRevisionSession } from "@/hooks/useStartRevisionSession";
import { useHomeLanguages } from "@/hooks/useHomeLanguages";
import { useContentDirection } from "@/hooks/useContentDirection";

import { useSubscriptionStore } from "@/store/subscription";
import { useLanguageStore } from "@/store/language";
import { useJurisdictionStore } from "@/store/jurisdiction";

import { brandColors } from "@/config";
import { getTranslatedText } from "@/utils/contentTranslation";

import type { CategoryResponse } from "@/types/category";
import type { LanguageInfo } from "@/types";

type CategoriesNavProp = NativeStackNavigationProp<
  HomeStackParamList,
  "Categories"
>;

type CategoriesRouteProp = RouteProp<HomeStackParamList, "Categories">;

type TopHeaderProps = {
  title: string;
  subtitle: string;
  isSubcategory: boolean;
  direction: ReturnType<typeof useContentDirection>;
  onBack: () => void;
};

function TopHeader({
  title,
  subtitle,
  isSubcategory,
  direction,
  onBack,
}: TopHeaderProps) {
  return (
    <View
      className="overflow-hidden px-5 pb-5 pt-3"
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
        {isSubcategory ? (
          <Pressable
            onPress={onBack}
            className="h-11 w-11 items-center justify-center rounded-2xl bg-white/15"
          >
            <MaterialCommunityIcons
              name={direction.isRTL ? "chevron-right" : "chevron-left"}
              size={26}
              color="white"
            />
          </Pressable>
        ) : (
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
            <MaterialCommunityIcons name="book-open-page-variant" size={23} color="white" />
          </View>
        )}

        <View className="mx-3 flex-1">
          <Text
            className="text-xs font-bold uppercase tracking-[2px] text-white/70"
            style={{ textAlign: direction.textAlign }}
          >
            Life in the UK
          </Text>

          <Text
            className="mt-1 text-2xl font-extrabold leading-8 text-white"
            numberOfLines={2}
            style={{ textAlign: direction.textAlign }}
          >
            {title}
          </Text>

          <Text
            className="mt-2 text-sm leading-6 text-white/80"
            numberOfLines={3}
            style={{ textAlign: direction.textAlign }}
          >
            {subtitle}
          </Text>
        </View>

        <View className="h-14 w-14 items-center justify-center rounded-3xl bg-white/15">
          <Text className="text-3xl">{isSubcategory ? "📖" : "📚"}</Text>
        </View>
      </View>
    </View>
  );
}

type SummaryCardProps = {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  value: string;
  helper: string;
  direction: ReturnType<typeof useContentDirection>;
};

function SummaryCard({
  icon,
  label,
  value,
  helper,
  direction,
}: SummaryCardProps) {
  return (
    <View className="flex-1 rounded-3xl bg-white p-4 dark:bg-gray-900">
      <View
        className="items-center justify-between"
        style={{ flexDirection: direction.rowDirection }}
      >
        <View className="h-10 w-10 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800">
          <MaterialCommunityIcons
            name={icon}
            size={21}
            color={brandColors.primary}
          />
        </View>

        <Text
          className="text-xs font-bold uppercase tracking-wide text-gray-400"
          style={{ textAlign: direction.textAlign }}
        >
          {label}
        </Text>
      </View>

      <Text
        className="mt-3 text-2xl font-extrabold text-gray-950 dark:text-white"
        style={{ textAlign: direction.textAlign }}
      >
        {value}
      </Text>

      <Text
        className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400"
        style={{ textAlign: direction.textAlign }}
      >
        {helper}
      </Text>
    </View>
  );
}

export function CategoriesScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<CategoriesNavProp>();
  const route = useRoute<CategoriesRouteProp>();

  const { licenceCategoryId, parentId, parentName } = route.params;

  const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
  const selectedLanguageCode = useLanguageStore((s) => s.language);
  const selectLanguage = useLanguageStore((s) => s.selectLanguage);

  const direction = useContentDirection();
  const jurisdiction = useJurisdictionStore((s) => s.jurisdiction);

  const [hasActiveMobileSubscription, setHasActiveMobileSubscription] =
    useState(() => useSubscriptionStore.getState().isPremium);

  const [upgradeModalVisible, setUpgradeModalVisible] = useState(false);
  const [loadingCategoryId, setLoadingCategoryId] = useState<number | null>(
    null,
  );

  const { languages, isLoading: languagesLoading } = useHomeLanguages();

  const {
    data: categories = [],
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useCategories(licenceCategoryId);

  useFocusEffect(
    useCallback(() => {
      setHasActiveMobileSubscription(useSubscriptionStore.getState().isPremium);
      refetch();
    }, [refetch]),
  );

  const displayedCategories = useMemo(() => {
    if (parentId != null) {
      return categories.filter((c) => c.parentCategoryId === parentId);
    }

    return categories.filter((c) => c.parentCategoryId === null);
  }, [categories, parentId]);

  const {
    startSession,
    isError: isSessionError,
    error: sessionError,
  } = useStartRevisionSession();

  const handleLanguageSelect = useCallback(
    (lang: LanguageInfo) => {
      selectLanguage(lang.id, lang.code, lang.direction);
    },
    [selectLanguage],
  );

  const handleCategoryPress = useCallback(
    async (category: CategoryResponse) => {
      const hasSubcategories = (category.subcategories ?? []).length > 0;

      if (hasSubcategories) {
        navigation.push("Categories", {
          licenceCategoryId,
          parentId: category.id,
          parentName: getTranslatedText(category, "name", selectedLanguageCode),
        });
        return;
      }

      const hasIncomplete = category.hasIncompleteSession === true;
      const hasCompleted = (category.completedSessionIds ?? []).length > 0;

      if (hasIncomplete || !hasCompleted) {
        setLoadingCategoryId(category.id);

        const data = await startSession({
          categoryId: category.id,
          licenceCategoryId,
          restart: false,
        });

        setLoadingCategoryId(null);

        if (!data) return;

        if (data.allQuestionsAttempted) {
          navigation.navigate("PracticeHistoryScreen", {
            categoryId: category.id,
            licenceCategoryId,
          });
        } else {
          navigation.navigate("QuestionScreen");
        }

        return;
      }

      navigation.navigate("PracticeHistoryScreen", {
        categoryId: category.id,
        licenceCategoryId,
      });
    },
    [licenceCategoryId, selectedLanguageCode, navigation, startSession],
  );

  const handleLockedPress = useCallback(() => {
    setUpgradeModalVisible(true);
  }, []);

  const handleHistoryPress = useCallback(
    (category: CategoryResponse) => {
      const isLocked =
        (category.isLocked ?? false) && !hasActiveMobileSubscription;

      if (isLocked) {
        setUpgradeModalVisible(true);
        return;
      }

      setLoadingCategoryId(category.id);

      startSession({
        categoryId: category.id,
        licenceCategoryId,
        restart: false,
      }).then((data) => {
        setLoadingCategoryId(null);

        if (!data) return;

        navigation.navigate("PracticeHistoryScreen", {
          categoryId: category.id,
          licenceCategoryId,
        });
      });
    },
    [licenceCategoryId, navigation, startSession, hasActiveMobileSubscription],
  );

  const handleUpgrade = useCallback(() => {
    setUpgradeModalVisible(false);

    navigation.navigate("PaywallScreen", {
      fromCategories: { licenceCategoryId, parentId, parentName },
    });
  }, [navigation, licenceCategoryId, parentId, parentName]);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  if (!jurisdiction) {
    return (
      <AppScreen>
        <ErrorState
          icon="🗺️"
          title={t("categories.missingJurisdictionTitle")}
          message={t("categories.missingJurisdictionMessage")}
          onRetry={() => navigation.goBack()}
        />
      </AppScreen>
    );
  }

  if (!licenceCategoryId) {
    return (
      <AppScreen>
        <ErrorState
          icon="📋"
          title={t("categories.missingLicenceCategoryTitle")}
          message={t("categories.missingLicenceCategoryMessage")}
          onRetry={() => navigation.goBack()}
        />
      </AppScreen>
    );
  }

  const isSubcategory = parentId != null;

  const screenTitle = isSubcategory
    ? parentName ?? t("categories.topicPractice", { defaultValue: "Topic practice" })
    : t("categories.practiceByTopic", { defaultValue: "Practise by topic" });

  // const screenSubtitle = isSubcategory
  //   ? t("categories.chooseLessonSubtitle", {
  //       defaultValue:
  //         "Choose a lesson and continue building your Life in the UK knowledge.",
  //     })
  //   : t("categories.practiceByTopicSubtitle", {
  //       defaultValue:
  //         "Study British values, history, government, law, and everyday life one topic at a time.",
  //     });

  return (
    <AppScreen edges={["top", "left", "right"]}>
      <View className="flex-1 bg-gray-50 dark:bg-black">
        <TopHeader
          title={screenTitle}
          subtitle={''}
          isSubcategory={isSubcategory}
          direction={direction}
          onBack={() => navigation.goBack()}
        />

        {!parentId && (
          <View className="px-1 pb-3 pt-4">
            {/* <View className="rounded-3xl bg-white p-4 dark:bg-gray-900">
              <Text
                className="mb-3 text-base font-extrabold text-gray-950 dark:text-white"
                style={{ textAlign: direction.textAlign }}
              >
                {t("home.selectLanguage")}
              </Text>

              
            </View> */}

            {languagesLoading ? null : (
                <LanguageSwitcher
                  languages={languages}
                  selectedLanguageId={selectedLanguageId}
                  onSelectLanguage={handleLanguageSelect}
                />
              )}
          </View>
        )}

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 5, paddingBottom: 28 }}
          showsVerticalScrollIndicator={false}
          style={{ direction: direction.isRTL ? "rtl" : "ltr" }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={handleRefresh}
              tintColor={brandColors.primary}
              colors={[brandColors.primary]}
            />
          }
        >
          {/* <View className="mt-2 flex-row gap-3">
            <SummaryCard
              icon="shape-outline"
              label={t("categories.topicsLabel", { defaultValue: "Topics" })}
              value={`${displayedCategories.length}`}
              helper={
                isSubcategory
                  ? t("categories.lessonsAvailable", {
                      defaultValue: "lessons available",
                    })
                  : t("categories.areasToStudy", {
                      defaultValue: "areas to study",
                    })
              }
              direction={direction}
            />

            <SummaryCard
              icon="school-outline"
              label={t("categories.modeLabel", { defaultValue: "Mode" })}
              value={
                isSubcategory
                  ? t("categories.learnMode", { defaultValue: "Learn" })
                  : t("categories.reviseMode", { defaultValue: "Revise" })
              }
              helper={t("categories.practiceAnytime", {
                defaultValue: "practice anytime",
              })}
              direction={direction}
            />
          </View> */}

          {isSessionError && (
            <View className="mt-5 rounded-3xl bg-red-50 p-4 dark:bg-red-900/20">
              <Text
                className="text-sm font-semibold text-red-600 dark:text-red-400"
                style={{ textAlign: direction.textAlign }}
              >
                {sessionError?.message ?? t("categories.sessionError")}
              </Text>
            </View>
          )}

          {!isLoading && !isError && displayedCategories.length > 0 && (
            // <View className="mt-5 rounded-[28px] bg-white p-4 dark:bg-gray-900">
              <OverallProgress
                categories={displayedCategories}
                direction={direction}
              />
            // </View>
          )}

          <View className="mt-7">
            <View
              className="mb-3 items-center justify-between"
              style={{ flexDirection: direction.rowDirection }}
            >
              <View className="flex-1">
                <Text
                  className="text-lg font-extrabold text-gray-950 dark:text-white"
                  style={{ textAlign: direction.textAlign }}
                >
                  {isSubcategory
                    ? t("categories.chooseLesson", {
                        defaultValue: "Choose a lesson",
                      })
                    : t("categories.chooseTopic", {
                        defaultValue: "Choose a topic",
                      })}
                </Text>

                <Text
                  className="mt-1 text-xs text-gray-500 dark:text-gray-400"
                  style={{ textAlign: direction.textAlign }}
                >
                  {isSubcategory
                    ? t("categories.chooseLessonHelper", {
                        defaultValue: "Select a lesson to continue practising.",
                      })
                    : t("categories.chooseTopicHelper", {
                        defaultValue: "Select a topic to start or resume practice.",
                      })}
                </Text>
              </View>
            </View>

            {isLoading && (
              <View className="rounded-[28px] bg-white p-4 dark:bg-gray-900">
                <CategoryListSkeleton />
              </View>
            )}

            {isError && !isLoading && (
              <View className="rounded-[28px] bg-white p-4 dark:bg-gray-900">
                <ErrorState
                  title={t("categories.fetchError")}
                  message={
                    __DEV__ && error?.message ? error.message : undefined
                  }
                  onRetry={() => refetch()}
                />
              </View>
            )}

            {!isLoading && !isError && displayedCategories.length === 0 && (
              <View className="rounded-[28px] bg-white p-4 dark:bg-gray-900">
                <EmptyState
                  icon="📚"
                  title={t("categories.emptyTitle")}
                  message={t("categories.emptyMessage")}
                />
              </View>
            )}

            {!isLoading && !isError && displayedCategories.length > 0 && (
              <View>
                {displayedCategories.map((category) => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    activeLang={selectedLanguageCode}
                    direction={direction}
                    hasSubscription={hasActiveMobileSubscription}
                    isStarting={loadingCategoryId === category.id}
                    onPress={handleCategoryPress}
                    onHistoryPress={handleHistoryPress}
                    onLockedPress={handleLockedPress}
                  />
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </View>

      <UpgradeModal
        visible={upgradeModalVisible}
        onClose={() => setUpgradeModalVisible(false)}
        onUpgrade={handleUpgrade}
      />
    </AppScreen>
  );
}
// import { useCallback, useEffect, useMemo } from "react";
// import { View, Text, ScrollView } from "react-native";
// import { brandColors } from "@/config";
// import { useTranslation } from "react-i18next";
// import { useNavigation } from "@react-navigation/native";
// import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
// import { AppScreen, LoadingState, ErrorState } from "@/components/common";
// import { LanguageSwitcher } from "@/components/language-switcher";
// import { HomeLogo, LicenceCategoryList, FeatureGrid } from "@/components/home";
// import type { FeatureKey } from "@/components/home";
// import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
// import { useAuthStore } from "@/store/auth";
// import { useSubscriptionStore } from "@/store/subscription";
// import { useLanguageStore } from "@/store/language";
// import { useLicenceCategoryStore } from "@/store/licenceCategory/licenceCategoryStore";
// import { useHomeLanguages } from "@/hooks/useHomeLanguages";
// import { useLicenceCategories } from "@/hooks/useLicenceCategories";
// import { useContentDirection } from "@/hooks/useContentDirection";
// import type { LanguageInfo } from "@/types";

// type HomeNavProp = NativeStackNavigationProp<HomeStackParamList, "HomeMain">;

// export function HomeScreen() {
//   const { t } = useTranslation();
//   const navigation = useNavigation<HomeNavProp>();
//   const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
//   const isGuest = useAuthStore((s) => s.isGuest);
//   const userType = useAuthStore((s) => s.userType);
//   const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
//   const selectLanguage = useLanguageStore((s) => s.selectLanguage);
//   const loadSelectedLanguage = useLanguageStore((s) => s.loadSelectedLanguage);
//   const direction = useContentDirection();
//   const isPremium = useSubscriptionStore((s) => s.isPremium);
//   const hasTranslation = useSubscriptionStore((s) => s.hasTranslation);
//   const showLanguageSection = !(isPremium && !hasTranslation);

//   const selectedLicenceCategoryId = useLicenceCategoryStore(
//     (s) => s.selectedLicenceCategoryId,
//   );
//   const selectLicenceCategory = useLicenceCategoryStore(
//     (s) => s.selectLicenceCategory,
//   );
//   const loadSelectedLicenceCategory = useLicenceCategoryStore(
//     (s) => s.loadSelectedLicenceCategory,
//   );

//   // Hydrate persisted language selection on mount
//   useEffect(() => {
//     loadSelectedLanguage();
//   }, [loadSelectedLanguage]);

//   // Hydrate persisted licence category selection on mount
//   useEffect(() => {
//     loadSelectedLicenceCategory();
//   }, [loadSelectedLicenceCategory]);

//   // Language data
//   const {
//     languages,
//     isLoading: languagesLoading,
//     isError: languagesError,
//     refetch: refetchLanguages,
//   } = useHomeLanguages();

//   // Licence category data
//   const {
//     data: categories = [],
//     isLoading: categoriesLoading,
//     isError: categoriesError,
//     error: categoriesErrorObj,
//     refetch: refetchCategories,
//   } = useLicenceCategories();

//   // Auto-select default licence category when categories load and no selection exists
//   useEffect(() => {
//     if (!categories || categories.length === 0) return;
//     if (selectedLicenceCategoryId !== null) return;

//     const defaultCategory = categories.find((c) => c.isDefault);
//     if (defaultCategory) {
//       selectLicenceCategory(defaultCategory.id, defaultCategory.code);
//     }
//   }, [categories, selectedLicenceCategoryId, selectLicenceCategory]);

//   const handleLanguageSelect = useCallback(
//     (lang: LanguageInfo) => {
//       selectLanguage(lang.id, lang.code, lang.direction);
//     },
//     [selectLanguage],
//   );

//   // Resolve the default licence category ID for Question Bank
//   const defaultLicenceCategoryId = useMemo(() => {
//     if (categories.length === 0) return null;
//     const defaultCat = categories.find((c) => c.isDefault);
//     return defaultCat?.id ?? categories[0]?.id ?? null;
//   }, [categories]);

//   const handleFeaturePress = useCallback(
//     (feature: FeatureKey) => {
//       const authGated: FeatureKey[] = [
//         "questionBank",
//         "mockTest",
//         "flaggedQuestions",
//         "trafficSigns",
//       ];

//       if (authGated.includes(feature) && !isAuthenticated) {
//         // Expired guest → sign up; signed-out registered user → sign in
//         navigation.navigate(
//           userType === "guest" ? "SignUpScreen" : "SignInScreen",
//         );
//         return;
//       }

//       // Navigate to sibling tab for Profile and Help Center
//       if (feature === "profile") {
//         if (!isAuthenticated) {
//           navigation.navigate(
//             userType === "guest" ? "SignUpScreen" : "SignInScreen",
//           );
//           return;
//         }
//         navigation.getParent()?.navigate("Profile");
//         return;
//       }
//       if (feature === "helpCenter") {
//         navigation.getParent()?.navigate("Help");
//         return;
//       }

//       // Question Bank → Categories screen with selected licence category
//       if (feature === "questionBank") {
//         if (defaultLicenceCategoryId) {
//           navigation.navigate("Categories", {
//             licenceCategoryId: defaultLicenceCategoryId,
//           });
//         } else {
//           navigation.navigate("MissingLicenceCategory");
//         }
//         return;
//       }

//       const simpleRoutes: Partial<Record<FeatureKey, keyof HomeStackParamList>> = {
//         mockTest: "MockTestStartScreen",
//         trafficSigns: "TrafficSignCategoriesScreen",
//         flaggedQuestions: "FlaggedQuestionsScreen",
//         pricing: "PaywallScreen",
//         settings: "Settings",
//         info: "InfoScreen",
//       };

//       const route = simpleRoutes[feature];
//       if (route) {
//         (navigation.navigate as (screen: string) => void)(route);
//       }
//     },
//     [isAuthenticated, navigation, defaultLicenceCategoryId],
//   );

//   return (
//     <AppScreen edges={["top", "left", "right"]}>
//       <ScrollView
//         className="flex-1"
//         contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 12 }}
//         showsVerticalScrollIndicator={false}
//         style={{ direction: direction.isRTL ? 'rtl' : 'ltr' }}
//       >
//         {/* Header with background */}
//         <View className="-mx-5 mb-4 rounded-b-2xl p-4" style={{ backgroundColor: brandColors.primary }}>
//           <HomeLogo />
//         </View>

//         {/* Select Language */}
//         {showLanguageSection && (
//           <>
//             <Text className="mb-3 mt-2 text-base font-bold text-gray-900 dark:text-white" style={{ textAlign: direction.textAlign }}>
//               {t("home.selectLanguage")}
//             </Text>
//             {languagesLoading ? (
//               <LoadingState size="small" />
//             ) : languagesError ? (
//               <ErrorState
//                 title={t("home.languagesError")}
//                 onRetry={() => refetchLanguages()}
//               />
//             ) : (
//               <LanguageSwitcher
//                 languages={languages}
//                 selectedLanguageId={selectedLanguageId}
//                 onSelectLanguage={handleLanguageSelect}
//               />
//             )}
//           </>
//         )}

//         {/* Licence Categories */}
//         <Text className="mb-3 mt-6 text-base font-bold text-gray-900 dark:text-white" style={{ textAlign: direction.textAlign }}>
//           {t("home.licenceCategories")}
//         </Text>
//         <LicenceCategoryList
//           categories={categories}
//           isLoading={categoriesLoading}
//           isError={categoriesError}
//           errorMessage={categoriesErrorObj?.message}
//           onRetry={() => refetchCategories()}
//           selectedCategoryId={selectedLicenceCategoryId}
//           onSelectCategory={(category) =>
//             selectLicenceCategory(category.id, category.code)
//           }
//         />

//         {/* Feature Grid */}
//         <Text className="mb-3 mt-6 text-base font-bold text-gray-900 dark:text-white" style={{ textAlign: direction.textAlign }}>
//           {t("home.theoryPractice")}
//         </Text>
//         <FeatureGrid onFeaturePress={handleFeaturePress} isAuthenticated={isAuthenticated} />
//       </ScrollView>
//     </AppScreen>
//   );
// }


import { useCallback, useEffect, useMemo } from "react";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { brandColors } from "@/config";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { AppScreen, LoadingState, ErrorState } from "@/components/common";
import { LanguageSwitcher } from "@/components/language-switcher";
import { HomeLogo, LicenceCategoryList } from "@/components/home";
import type { FeatureKey } from "@/components/home";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";

import { useAuthStore } from "@/store/auth";
import { useSubscriptionStore } from "@/store/subscription";
import { useLanguageStore } from "@/store/language";
import { useLicenceCategoryStore } from "@/store/licenceCategory/licenceCategoryStore";

import { useHomeLanguages } from "@/hooks/useHomeLanguages";
import { useLicenceCategories } from "@/hooks/useLicenceCategories";
import { useContentDirection } from "@/hooks/useContentDirection";
import { openStoreReviewPage } from "@/utils/store-review";

import type { LanguageInfo } from "@/types";

type HomeNavProp = NativeStackNavigationProp<HomeStackParamList, "HomeMain">;

type QuickActionProps = {
  title: string;
  subtitle: string;
  icon: string;
  onPress: () => void;
  dark?: boolean;
};

function QuickAction({
  title,
  subtitle,
  icon,
  onPress,
  dark = false,
}: QuickActionProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`mb-3 rounded-3xl p-4 ${
        dark ? "bg-gray-950 dark:bg-white" : "bg-white dark:bg-gray-900"
      }`}
      style={{
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
      }}
    >
      <View className="flex-row items-center">
        <View
          className={`mr-4 h-12 w-12 items-center justify-center rounded-2xl ${
            dark ? "bg-white/15 dark:bg-black/10" : "bg-gray-100 dark:bg-gray-800"
          }`}
        >
          <Text className="text-2xl">{icon}</Text>
        </View>

        <View className="flex-1">
          <Text
            className={`text-base font-extrabold ${
              dark
                ? "text-white dark:text-gray-950"
                : "text-gray-950 dark:text-white"
            }`}
          >
            {title}
          </Text>

          <Text
            className={`mt-1 text-xs ${
              dark
                ? "text-white/75 dark:text-gray-700"
                : "text-gray-500 dark:text-gray-400"
            }`}
          >
            {subtitle}
          </Text>
        </View>

        <Text
          className={`text-xl ${
            dark
              ? "text-white dark:text-gray-950"
              : "text-gray-400 dark:text-gray-500"
          }`}
        >
          →
        </Text>
      </View>
    </Pressable>
  );
}

type StatCardProps = {
  label: string;
  value: string;
  helper: string;
};

function StatCard({ label, value, helper }: StatCardProps) {
  return (
    <View className="flex-1 rounded-3xl bg-white p-4 dark:bg-gray-900">
      <Text className="text-xs font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </Text>
      <Text className="mt-2 text-2xl font-extrabold text-gray-950 dark:text-white">
        {value}
      </Text>
      <Text className="mt-1 text-xs text-gray-500 dark:text-gray-400">
        {helper}
      </Text>
    </View>
  );
}

export function HomeScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<HomeNavProp>();

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userType = useAuthStore((s) => s.userType);

  const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
  const selectLanguage = useLanguageStore((s) => s.selectLanguage);
  const loadSelectedLanguage = useLanguageStore((s) => s.loadSelectedLanguage);

  const direction = useContentDirection();

  const isPremium = useSubscriptionStore((s) => s.isPremium);
  const hasTranslation = useSubscriptionStore((s) => s.hasTranslation);
  const showLanguageSection = !(isPremium && !hasTranslation);

  const selectedLicenceCategoryId = useLicenceCategoryStore(
    (s) => s.selectedLicenceCategoryId,
  );
  const selectLicenceCategory = useLicenceCategoryStore(
    (s) => s.selectLicenceCategory,
  );
  const loadSelectedLicenceCategory = useLicenceCategoryStore(
    (s) => s.loadSelectedLicenceCategory,
  );

  useEffect(() => {
    loadSelectedLanguage();
  }, [loadSelectedLanguage]);

  useEffect(() => {
    loadSelectedLicenceCategory();
  }, [loadSelectedLicenceCategory]);

  const {
    languages,
    isLoading: languagesLoading,
    isError: languagesError,
    refetch: refetchLanguages,
  } = useHomeLanguages();

  const {
    data: categories = [],
    isLoading: categoriesLoading,
    isError: categoriesError,
    error: categoriesErrorObj,
    refetch: refetchCategories,
  } = useLicenceCategories();

  useEffect(() => {
    if (!categories || categories.length === 0) return;
    if (selectedLicenceCategoryId !== null) return;

    const defaultCategory = categories.find((c) => c.isDefault);

    if (defaultCategory) {
      selectLicenceCategory(defaultCategory.id, defaultCategory.code);
    }
  }, [categories, selectedLicenceCategoryId, selectLicenceCategory]);

  const handleLanguageSelect = useCallback(
    (lang: LanguageInfo) => {
      selectLanguage(lang.id, lang.code, lang.direction);
    },
    [selectLanguage],
  );

  const activeLicenceCategoryId = useMemo(() => {
    if (selectedLicenceCategoryId) return selectedLicenceCategoryId;

    const defaultCat = categories.find((c) => c.isDefault);
    return defaultCat?.id ?? categories[0]?.id ?? null;
  }, [categories, selectedLicenceCategoryId]);

  const goToAuth = useCallback(() => {
    navigation.navigate(userType === "guest" ? "SignUpScreen" : "SignInScreen");
  }, [navigation, userType]);

  const handleFeaturePress = useCallback(
    (feature: FeatureKey) => {
      const authGated: FeatureKey[] = [
        "questionBank",
        "mockTest",
        "flaggedQuestions",
        "trafficSigns",
      ];

      if (authGated.includes(feature) && !isAuthenticated) {
        goToAuth();
        return;
      }

      if (feature === "profile") {
        if (!isAuthenticated) {
          goToAuth();
          return;
        }

        navigation.getParent()?.navigate("Profile");
        return;
      }

      if (feature === "helpCenter") {
        navigation.getParent()?.navigate("Help");
        return;
      }

      if (feature === "questionBank") {
        if (activeLicenceCategoryId) {
          navigation.navigate("Categories", {
            licenceCategoryId: activeLicenceCategoryId,
          });
        } else {
          navigation.navigate("MissingLicenceCategory");
        }
        return;
      }

      const simpleRoutes: Partial<Record<FeatureKey, keyof HomeStackParamList>> = {
        mockTest: "MockTestStartScreen",
        trafficSigns: "TrafficSignCategoriesScreen",
        flaggedQuestions: "FlaggedQuestionsScreen",
        pricing: "PaywallScreen",
        settings: "Settings",
        info: "InfoScreen",
      };

      const route = simpleRoutes[feature];

      if (route) {
        (navigation.navigate as (screen: string) => void)(route);
      }
    },
    [activeLicenceCategoryId, goToAuth, isAuthenticated, navigation],
  );

  const startPractice = useCallback(() => {
    handleFeaturePress("questionBank");
  }, [handleFeaturePress]);

  const startMockTest = useCallback(() => {
    handleFeaturePress("mockTest");
  }, [handleFeaturePress]);

  const openFlagged = useCallback(() => {
    handleFeaturePress("flaggedQuestions");
  }, [handleFeaturePress]);

  const openTrafficSigns = useCallback(() => {
    handleFeaturePress("trafficSigns");
  }, [handleFeaturePress]);

  const openPricing = useCallback(() => {
    handleFeaturePress("pricing");
  }, [handleFeaturePress]);

  const openSettings = useCallback(() => {
    handleFeaturePress("settings");
  }, [handleFeaturePress]);

  const openInfo = useCallback(() => {
    handleFeaturePress("info");
  }, [handleFeaturePress]);

  const openHelpCenter = useCallback(() => {
    handleFeaturePress("helpCenter");
  }, [handleFeaturePress]);

  const openStudyGuide = useCallback(() => {
    Linking.openURL("https://www.lifeintheuktestpractice.uk/am/guide");
  }, []);

  return (
    <AppScreen edges={["top", "left", "right"]}>
      <ScrollView
        className="flex-1 bg-gray-50 dark:bg-black"
        contentContainerStyle={{ paddingHorizontal: 0, paddingBottom: 28 }}
        showsVerticalScrollIndicator={false}
        style={{ direction: direction.isRTL ? "rtl" : "ltr" }}
      >
        {/* Header / Hero */}
        <View
          className="mt-3 overflow-hidden rounded-[32px] p-5"
          style={{
            backgroundColor: brandColors.primary,
            shadowColor: brandColors.primary,
            shadowOpacity: 0.25,
            shadowRadius: 18,
            shadowOffset: { width: 0, height: 10 },
            elevation: 5,
          }}
        >
          <View className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-black/50" />
          <View className="absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-black/50" />

          <View className="flex-row items-start justify-between">
            <View className="flex-1 pr-4">
              <Text
                className="text-sm font-bold uppercase tracking-[2px] text-white/75"
                style={{ textAlign: direction.textAlign }}
              >
                {t("home.heroLabel")}
              </Text>

              <Text
                className="mt-3 text-3xl font-extrabold leading-9 text-white"
                style={{ textAlign: direction.textAlign }}
              >
                {t("home.heroTitle")}
              </Text>

              {/* <Text
                className="mt-3 text-sm leading-6 text-white/80"
                style={{ textAlign: direction.textAlign }}
              >
                Practise questions, take mock tests, and review the topics that
                matter most before test day.
              </Text> */}
            </View>

            <View className="h-16 w-16 items-center justify-center rounded-3xl bg-dark/15">
              {/* <Text className="text-4xl">🇬🇧</Text> */}
              <HomeLogo />
            </View>
          </View>

          <Pressable
            onPress={startPractice}
            className="mt-6 rounded-2xl bg-white px-5 py-4"
          >
            <View className="flex-row items-center justify-between">
              <Text className="text-base font-extrabold text-gray-950">
                {t("home.startPractice")}
              </Text>
              <Text className="text-lg font-bold text-gray-950">→</Text>
            </View>
          </Pressable>
        </View>

        {/* Language Switcher - moved directly below header */}
        {showLanguageSection && (
          <View className="mt-5 ">
            {languagesLoading ? (
              <LoadingState size="small" />
            ) : languagesError ? (
              <ErrorState
                title={t("home.languagesError")}
                onRetry={() => refetchLanguages()}
              />
            ) : (
              <LanguageSwitcher
                languages={languages}
                selectedLanguageId={selectedLanguageId}
                onSelectLanguage={handleLanguageSelect}
              />
            )}

            
          </View>
        )}

        {/* Readiness Cards */}
        {/* <View className="mt-5 flex-row gap-3">
          <StatCard label="Questions" value="24+" helper="per mock test" />
          <StatCard label="Target" value="75%" helper="passing score" />
        </View> */}

        {/* Main Actions */}
        <View className="mt-7">
          {/* <Text
            className="mb-3 text-lg font-extrabold text-gray-950 dark:text-white"
            style={{ textAlign: direction.textAlign }}
          >
            {t("home.practicePlan")}
          </Text> */}

          <QuickAction
            icon="📚"
            title={t("home.practiseByTopic")}
            subtitle={t("home.practiseByTopicSubtitle")}
            onPress={startPractice}
          />

          <QuickAction
            // dark
            icon="📝"
            title={t("home.takeMockTest")}
            subtitle={t("home.takeMockTestSubtitle")}
            onPress={startMockTest}
          />

          <QuickAction
            icon="🚩"
            title={t("home.reviewFlagged")}
            subtitle={t("home.reviewFlaggedSubtitle")}
            onPress={openFlagged}
          />


          <QuickAction
            icon="📖"
            title={t("home.studyGuide")}
            subtitle={t("home.studyGuideSubtitle")}
            onPress={openStudyGuide}
          />

          {/* <QuickAction
            icon="🚦"
            title="Traffic signs"
            subtitle="Revise road signs and visual questions"
            onPress={openTrafficSigns}
          /> */}

          <QuickAction
            icon="👑"
            title={t("home.goPremium")}
            subtitle={t("home.goPremiumSubtitle")}
            onPress={openPricing}
          />

          <QuickAction
            icon="⚙️"
            title={t("home.settings")}
            subtitle={t("home.settingsSubtitle")}
            onPress={openSettings}
          />

          <QuickAction
            icon="ℹ️"
            title={t("home.info")}
            subtitle={t("home.informationSubtitle")}
            onPress={openInfo}
          />

          <QuickAction
            icon="💬"
            title={t("home.helpCenter")}
            subtitle={t("home.helpCenterSubtitle")}
            onPress={openHelpCenter}
          />

          <QuickAction
            icon="🌟"
            title={t("home.rateUs")}
            subtitle={t("home.rateUsSubtitle")}
            onPress={openStoreReviewPage}
          />
        </View>

        {/* Topics / Categories */}
        {/* <View className="mt-7">
          <View className="mb-3">
            <Text
              className="text-lg font-extrabold text-gray-950 dark:text-white"
              style={{ textAlign: direction.textAlign }}
            >
              Study topics
            </Text>
            <Text
              className="mt-1 text-xs text-gray-500 dark:text-gray-400"
              style={{ textAlign: direction.textAlign }}
            >
              Pick the area you want to practise first
            </Text>
          </View>

          <View className="rounded-[28px] bg-white p-4 dark:bg-gray-900">
            <LicenceCategoryList
              categories={categories}
              isLoading={categoriesLoading}
              isError={categoriesError}
              errorMessage={categoriesErrorObj?.message}
              onRetry={() => refetchCategories()}
              selectedCategoryId={selectedLicenceCategoryId}
              onSelectCategory={(category) =>
                selectLicenceCategory(category.id, category.code)
              }
            />
          </View>
        </View> */}
      </ScrollView>
    </AppScreen>
  );
}
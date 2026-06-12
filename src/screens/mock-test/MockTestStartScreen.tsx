// import { useState, useEffect, useCallback } from "react";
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
// import { LanguageSwitcher } from "@/components/language-switcher";
// import { useResolvedTheme } from "@/hooks/useResolvedTheme";
// import { useContentDirection } from "@/hooks/useContentDirection";
// import { useMobileSubscriptionStatus } from "@/hooks/useMobileSubscriptionStatus";
// import { useHomeLanguages } from "@/hooks/useHomeLanguages";
// import { useJurisdictionStore } from "@/store/jurisdiction";
// import { useLanguageStore } from "@/store/language";
// import { useLicenceCategoryStore } from "@/store/licenceCategory/licenceCategoryStore";
// import { fetchCurrentUser, fetchMockTestConfig } from "@/api/mock-test";
// import { brandColors } from "@/config";
// import type { MockTestConfigResponse } from "@/types/mock-test";
// import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";

// type NavProp = NativeStackNavigationProp<HomeStackParamList, "MockTestStartScreen">;

// export function MockTestStartScreen() {
//   const { t } = useTranslation();
//   const navigation = useNavigation<NavProp>();
//   const { colors, isDark } = useResolvedTheme();
//   const direction = useContentDirection();
//   const { hasActiveMobileSubscription } = useMobileSubscriptionStatus();

//   const { languages } = useHomeLanguages();
//   const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
//   const selectLanguage = useLanguageStore((s) => s.selectLanguage);

//   const jurisdictionId = useJurisdictionStore((s) => s.jurisdiction?.id ?? 0);
//   const selectedLicenceCategoryId = useLicenceCategoryStore(
//     (s) => s.selectedLicenceCategoryId,
//   );

//   const [config, setConfig] = useState<MockTestConfigResponse | null>(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [userJurisdictionId, setUserJurisdictionId] = useState(0);
//   const [showCategoryWarning, setShowCategoryWarning] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   const loadData = useCallback(async () => {
//     try {
//       setIsLoading(true);
//       setError(null);

//       let jId = jurisdictionId;
//       try {
//         const user = await fetchCurrentUser();
//         const fetchedJId =
//           user.activeJurisdictionId ?? user.activeJurisdiction?.id ?? 0;
//         if (fetchedJId) jId = fetchedJId;
//       } catch {
//         // fallback to store jurisdiction
//       }
//       setUserJurisdictionId(jId);

//       if (selectedLicenceCategoryId && jId) {
//         const cfg = await fetchMockTestConfig(jId, selectedLicenceCategoryId);
//         setConfig(cfg);
//       }
//     } catch (err: any) {
//       setError(err?.message ?? t("mockTest.common.error"));
//     } finally {
//       setIsLoading(false);
//     }
//   }, [jurisdictionId, selectedLicenceCategoryId, t]);

//   useEffect(() => {
//     loadData();
//   }, [loadData]);

//   const hasFreeMockTests = config
//     ? config.freeMockTests > config.mockTestsTaken
//     : false;

//   const handleStartTest = useCallback(() => {
//     if (!selectedLicenceCategoryId) {
//       setShowCategoryWarning(true);
//       return;
//     }
//     if (!hasActiveMobileSubscription && !hasFreeMockTests) {
//       navigation.navigate("PaywallScreen");
//       return;
//     }
//     navigation.navigate("MockTestScreen", {
//       jurisdictionId: userJurisdictionId,
//       licenceCategoryId: selectedLicenceCategoryId,
//     });
//   }, [
//     selectedLicenceCategoryId,
//     userJurisdictionId,
//     navigation,
//     hasActiveMobileSubscription,
//     hasFreeMockTests,
//   ]);

//   const handleViewHistory = useCallback(() => {
//     navigation.navigate("MockTestHistoryScreen");
//   }, [navigation]);

//   // ── Loading ──
//   if (isLoading) {
//     return (
//       <AppScreen>
//         <View className="flex-1 items-center justify-center p-6">
//           <ActivityIndicator size="large" color={brandColors.primary} />
//           <Text className="mt-4 text-center text-base text-gray-500 dark:text-gray-400">
//             {t("mockTest.start.loading")}
//           </Text>
//         </View>
//       </AppScreen>
//     );
//   }

//   // ── Error ──
//   if (error && !config) {
//     return (
//       <AppScreen>
//         <View className="flex-1 items-center justify-center p-6">
//           <MaterialCommunityIcons
//             name="alert-circle-outline"
//             size={56}
//             color={colors.textTertiary}
//           />
//           <Text className="mt-4 text-center text-base text-gray-500 dark:text-gray-400">
//             {error}
//           </Text>
//           <TouchableOpacity
//             onPress={loadData}
//             className="mt-4 rounded-xl bg-brand-primary px-6 py-3"
//             activeOpacity={0.8}
//           >
//             <Text className="text-center font-semibold text-white">
//               {t("mockTest.common.retry")}
//             </Text>
//           </TouchableOpacity>
//         </View>
//       </AppScreen>
//     );
//   }

//   const cardBg = isDark ? "bg-slate-800" : "bg-slate-50";
//   const cardBorder = isDark ? "border-slate-700" : "border-slate-200";

//   return (
//     <AppScreen>
//       {/* Language Switcher — sticky below header */}
//       {languages.length > 0 && (
//         <View style={{ paddingHorizontal: 16, paddingTop: 2, paddingBottom: 4 }}>
//           <LanguageSwitcher
//             languages={languages}
//             selectedLanguageId={selectedLanguageId}
//             onSelectLanguage={(lang) =>
//               selectLanguage(lang.id, lang.code, lang.direction)
//             }
//           />
//         </View>
//       )}

//       <ScrollView
//         className="flex-1"
//         contentContainerStyle={{ paddingBottom: 32, paddingHorizontal: 16 }}
//         showsVerticalScrollIndicator={false}
//         style={{ direction: direction.isRTL ? 'rtl' : 'ltr' }}
//       >
//         {/* Hero Header */}
//         <View className="mt-3 items-center">
//           <Text className="text-3xl font-extrabold text-gray-900 dark:text-white">
//             {t("mockTest.start.title")}
//           </Text>
//           <Text className="mt-2 text-center text-base text-gray-500 dark:text-gray-400">
//             {t("mockTest.start.subtitle")}
//           </Text>
//         </View>

//         {/* Category Warning Banner */}
//         {showCategoryWarning && (
//           <View className="mt-4 flex-row items-center rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3">
//             <MaterialCommunityIcons
//               name="alert"
//               size={20}
//               color="#F59E0B"
//             />
//             <Text className="ml-2 flex-1 text-sm font-medium text-amber-700 dark:text-amber-400">
//               {t("mockTest.start.categoryWarning")}
//             </Text>
//             <TouchableOpacity
//               onPress={() => setShowCategoryWarning(false)}
//               hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
//             >
//               <MaterialCommunityIcons
//                 name="close"
//                 size={18}
//                 color="#F59E0B"
//               />
//             </TouchableOpacity>
//           </View>
//         )}

//         {/* Config Not Available */}
//         {!config && !isLoading && (
//           <View className={`mt-6 rounded-2xl border ${cardBorder} ${cardBg} p-5`}>
//             <View className="items-center">
//               <MaterialCommunityIcons
//                 name="clipboard-alert-outline"
//                 size={48}
//                 color={colors.textTertiary}
//               />
//               <Text className="mt-3 text-center text-base text-gray-500 dark:text-gray-400">
//                 {t("mockTest.start.unavailable")}
//               </Text>
//             </View>
//           </View>
//         )}

//         {/* Stat Cards (2×2) */}
//         {config && (
//           <View className="mt-6">
//             <View className="flex-row gap-3">
//               <StatCard
//                 icon="file-document-outline"
//                 label={t("mockTest.start.totalQuestions")}
//                 value={String(config.totalQuestions)}
//                 isDark={isDark}
//               />
//               <StatCard
//                 icon="clock-outline"
//                 label={t("mockTest.start.duration")}
//                 value={`${config.durationMinutes} ${t("mockTest.common.min")}`}
//                 isDark={isDark}
//               />
//             </View>
//             <View className="mt-3 flex-row gap-3">
//               <StatCard
//                 icon="check-circle-outline"
//                 label={t("mockTest.start.passMark")}
//                 value={`${config.passMark}/${config.totalQuestions}`}
//                 isDark={isDark}
//               />
//               <StatCard
//                 icon="chart-bar"
//                 label={t("mockTest.start.passPercentage")}
//                 value={`${config.passPercentage}%`}
//                 isDark={isDark}
//               />
//             </View>
//           </View>
//         )}

//         {/* Instructions Card */}
//         {config && (
//           <View
//             className={`mt-5 rounded-2xl border ${cardBorder} ${cardBg} p-5`}
//           >
//             <View className="mb-3 flex-row items-center">
//               <MaterialCommunityIcons
//                 name="clipboard-text-outline"
//                 size={22}
//                 color={brandColors.primary}
//               />
//               <Text className="ml-2 text-lg font-bold text-gray-900 dark:text-white">
//                 {t("mockTest.start.instructionsTitle")}
//               </Text>
//             </View>
//             {[
//               t("mockTest.start.instruction1"),
//               t("mockTest.start.instruction2", {
//                 minutes: config.durationMinutes,
//               }),
//               t("mockTest.start.instruction3", {
//                 passMark: config.passMark,
//                 passPercentage: config.passPercentage,
//               }),
//               t("mockTest.start.instruction4"),
//               t("mockTest.start.instruction5"),
//             ].map((text, idx) => (
//               <View key={idx} className="mb-2 flex-row items-start">
//                 <MaterialCommunityIcons
//                   name="check-circle"
//                   size={18}
//                   color={brandColors.primary}
//                   style={{ marginTop: 2 }}
//                 />
//                 <Text className="ml-2 flex-1 text-sm leading-5 text-gray-700 dark:text-gray-300">
//                   {text}
//                 </Text>
//               </View>
//             ))}
//           </View>
//         )}

//         {/* Action Buttons */}
//         <View className="mt-6 gap-3">
//           <TouchableOpacity
//             onPress={handleStartTest}
//             disabled={!selectedLicenceCategoryId || !config}
//             className={`rounded-xl py-4 ${
//               !selectedLicenceCategoryId || !config
//                 ? "bg-gray-400"
//                 : "bg-brand-primary"
//             }`}
//             activeOpacity={0.8}
//           >
//             <Text className="text-center text-base font-extrabold uppercase tracking-wider text-white">
//               {t("mockTest.start.startButton")}
//             </Text>
//           </TouchableOpacity>

//           <TouchableOpacity
//             onPress={handleViewHistory}
//             className="rounded-xl border-2 border-brand-primary py-4"
//             activeOpacity={0.8}
//           >
//             <Text className="text-center text-base font-extrabold uppercase tracking-wider text-brand-primary">
//               {t("mockTest.start.historyButton")}
//             </Text>
//           </TouchableOpacity>
//         </View>
//       </ScrollView>
//     </AppScreen>
//   );
// }

// // ── Stat Card Component ──

// interface StatCardProps {
//   icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
//   label: string;
//   value: string;
//   isDark: boolean;
// }

// function StatCard({ icon, label, value, isDark }: StatCardProps) {
//   return (
//     <View
//       className={`flex-1 rounded-xl border p-4 ${
//         isDark ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-slate-50"
//       }`}
//     >
//       <View className="mb-2 flex-row items-center">
//         <MaterialCommunityIcons
//           name={icon}
//           size={20}
//           color={brandColors.primary}
//         />
//         <Text className="ml-2 text-xs font-medium text-gray-500 dark:text-gray-400">
//           {label}
//         </Text>
//       </View>
//       <Text className="text-2xl font-extrabold text-gray-900 dark:text-white">
//         {value}
//       </Text>
//     </View>
//   );
// }


import { useState, useEffect, useCallback } from "react";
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
import { LanguageSwitcher } from "@/components/language-switcher";

import { useResolvedTheme } from "@/hooks/useResolvedTheme";
import { useContentDirection } from "@/hooks/useContentDirection";
import { useMobileSubscriptionStatus } from "@/hooks/useMobileSubscriptionStatus";
import { useHomeLanguages } from "@/hooks/useHomeLanguages";

import { useJurisdictionStore } from "@/store/jurisdiction";
import { useLanguageStore } from "@/store/language";
import { useLicenceCategoryStore } from "@/store/licenceCategory/licenceCategoryStore";

import { fetchCurrentUser, fetchMockTestConfig } from "@/api/mock-test";
import { brandColors } from "@/config";

import type { MockTestConfigResponse } from "@/types/mock-test";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
import type { LanguageInfo } from "@/types";

type NavProp = NativeStackNavigationProp<
  HomeStackParamList,
  "MockTestStartScreen"
>;

type HeroHeaderProps = {
  title: string;
  subtitle: string;
  direction: ReturnType<typeof useContentDirection>;
  onBack: () => void;
};

function HeroHeader({ title, subtitle, direction, onBack }: HeroHeaderProps) {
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

          {/* <Text
            className="mt-2 text-sm leading-6 text-white/80"
            numberOfLines={3}
            style={{ textAlign: direction.textAlign }}
          >
            {subtitle}
          </Text> */}
        </View>

        <View className="h-14 w-14 items-center justify-center rounded-3xl bg-white/15">
          <MaterialCommunityIcons
            name="clipboard-check-outline"
            size={30}
            color="white"
          />
        </View>
      </View>
    </View>
  );
}

type StatCardProps = {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  label: string;
  value: string;
  direction: ReturnType<typeof useContentDirection>;
};

function StatCard({ icon, label, value, direction }: StatCardProps) {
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
          className="flex-1 text-xs font-bold uppercase tracking-wide text-gray-400"
          numberOfLines={2}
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
    </View>
  );
}

type InfoRowProps = {
  text: string;
  direction: ReturnType<typeof useContentDirection>;
};

function InfoRow({ text, direction }: InfoRowProps) {
  return (
    <View
      className="mb-3 items-start"
      style={{ flexDirection: direction.rowDirection }}
    >
      <View className="mt-0.5 h-7 w-7 items-center justify-center rounded-full bg-brand-primary/10">
        <MaterialCommunityIcons
          name="check"
          size={16}
          color={brandColors.primary}
        />
      </View>

      <Text
        className="mx-3 flex-1 text-sm leading-6 text-gray-700 dark:text-gray-300"
        style={{ textAlign: direction.textAlign }}
      >
        {text}
      </Text>
    </View>
  );
}

type PrimaryButtonProps = {
  title: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  onPress: () => void;
  disabled?: boolean;
  direction: ReturnType<typeof useContentDirection>;
};

function PrimaryButton({
  title,
  icon,
  onPress,
  disabled,
  direction,
}: PrimaryButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
      className={`rounded-3xl px-5 py-4 ${
        disabled ? "bg-gray-400" : "bg-brand-primary"
      }`}
      style={{
        shadowColor: disabled ? "#000" : brandColors.primary,
        shadowOpacity: disabled ? 0.08 : 0.24,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 8 },
        elevation: disabled ? 1 : 4,
      }}
    >
      <View
        className="items-center justify-center"
        style={{ flexDirection: direction.rowDirection }}
      >
        <MaterialCommunityIcons name={icon} size={22} color="white" />

        <Text
          className="mx-2 text-center text-base font-extrabold text-white"
          style={{ textAlign: "center" }}
        >
          {title}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

type SecondaryButtonProps = {
  title: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  onPress: () => void;
  direction: ReturnType<typeof useContentDirection>;
};

function SecondaryButton({
  title,
  icon,
  onPress,
  direction,
}: SecondaryButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      className="rounded-3xl bg-white px-5 py-4 dark:bg-gray-900"
      style={{
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 2,
      }}
    >
      <View
        className="items-center justify-center"
        style={{ flexDirection: direction.rowDirection }}
      >
        <MaterialCommunityIcons
          name={icon}
          size={22}
          color={brandColors.primary}
        />

        <Text
          className="mx-2 text-center text-base font-extrabold text-brand-primary"
          style={{ textAlign: "center" }}
        >
          {title}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export function MockTestStartScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavProp>();
  const { colors } = useResolvedTheme();
  const direction = useContentDirection();
  const { hasActiveMobileSubscription } = useMobileSubscriptionStatus();

  const { languages } = useHomeLanguages();
  const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
  const selectLanguage = useLanguageStore((s) => s.selectLanguage);

  const jurisdictionId = useJurisdictionStore((s) => s.jurisdiction?.id ?? 0);

  const selectedLicenceCategoryId = useLicenceCategoryStore(
    (s) => s.selectedLicenceCategoryId,
  );

  const [config, setConfig] = useState<MockTestConfigResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userJurisdictionId, setUserJurisdictionId] = useState(0);
  const [showCategoryWarning, setShowCategoryWarning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      let jId = jurisdictionId;

      try {
        const user = await fetchCurrentUser();
        const fetchedJId =
          user.activeJurisdictionId ?? user.activeJurisdiction?.id ?? 0;

        if (fetchedJId) jId = fetchedJId;
      } catch {
        // Fallback to store jurisdiction.
      }

      setUserJurisdictionId(jId);

      if (selectedLicenceCategoryId && jId) {
        const cfg = await fetchMockTestConfig(jId, selectedLicenceCategoryId);
        setConfig(cfg);
      }
    } catch (err: any) {
      setError(err?.message ?? t("mockTest.common.error"));
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jurisdictionId, selectedLicenceCategoryId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const hasFreeMockTests = config
    ? config.freeMockTests > config.mockTestsTaken
    : false;

  const freeTestsRemaining = config
    ? Math.max(config.freeMockTests - config.mockTestsTaken, 0)
    : 0;

  const handleStartTest = useCallback(() => {
    if (!selectedLicenceCategoryId) {
      setShowCategoryWarning(true);
      return;
    }

    if (!hasActiveMobileSubscription && !hasFreeMockTests) {
      navigation.navigate("PaywallScreen");
      return;
    }

    navigation.navigate("MockTestScreen", {
      jurisdictionId: userJurisdictionId,
      licenceCategoryId: selectedLicenceCategoryId,
    });
  }, [
    selectedLicenceCategoryId,
    userJurisdictionId,
    navigation,
    hasActiveMobileSubscription,
    hasFreeMockTests,
  ]);

  const handleViewHistory = useCallback(() => {
    navigation.navigate("MockTestHistoryScreen");
  }, [navigation]);

  const handleLanguageSelect = useCallback(
    (lang: LanguageInfo) => {
      selectLanguage(lang.id, lang.code, lang.direction);
    },
    [selectLanguage],
  );

  if (isLoading) {
    return (
      <AppScreen edges={["top", "left", "right"]}>
        <View className="flex-1 items-center justify-center bg-gray-50 p-6 dark:bg-black">
          <View className="rounded-[32px] bg-white p-6 dark:bg-gray-900">
            <ActivityIndicator size="large" color={brandColors.primary} />

            <Text className="mt-4 text-center text-base font-semibold text-gray-500 dark:text-gray-400">
              {t("mockTest.start.loading")}
            </Text>
          </View>
        </View>
      </AppScreen>
    );
  }

  if (error && !config) {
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
                {error}
              </Text>

              <TouchableOpacity
                onPress={loadData}
                className="mt-5 rounded-2xl bg-brand-primary px-6 py-3"
                activeOpacity={0.85}
              >
                <Text className="text-center font-extrabold text-white">
                  {t("mockTest.common.retry")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </AppScreen>
    );
  }

  return (
    <AppScreen edges={["top", "left", "right"]}>
      <View className="flex-1 bg-gray-50 dark:bg-black">
        <HeroHeader
          title={t("mockTest.start.title")}
          subtitle={t("mockTest.start.subtitle")}
          direction={direction}
          onBack={() => navigation.goBack()}
        />

        {languages.length > 0 && (
          <View className="px-1 pb-3 pt-4">
            {/* <View className="rounded-3xl bg-white p-4 dark:bg-gray-900">
              <Text
                className="mb-3 text-base font-extrabold text-gray-950 dark:text-white"
                style={{ textAlign: direction.textAlign }}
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
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          style={{ direction: direction.isRTL ? "rtl" : "ltr" }}
        >
          {showCategoryWarning && (
            <View className="mt-2 rounded-3xl bg-amber-50 p-4 dark:bg-amber-900/20">
              <View
                className="items-start"
                style={{ flexDirection: direction.rowDirection }}
              >
                <View className="h-10 w-10 items-center justify-center rounded-2xl bg-amber-100 dark:bg-amber-900/30">
                  <MaterialCommunityIcons
                    name="alert"
                    size={21}
                    color="#F59E0B"
                  />
                </View>

                <Text
                  className="mx-3 flex-1 text-sm font-semibold leading-6 text-amber-700 dark:text-amber-400"
                  style={{ textAlign: direction.textAlign }}
                >
                  {t("mockTest.start.categoryWarning")}
                </Text>

                <TouchableOpacity
                  onPress={() => setShowCategoryWarning(false)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <MaterialCommunityIcons
                    name="close"
                    size={20}
                    color="#F59E0B"
                  />
                </TouchableOpacity>
              </View>
            </View>
          )}

          {!config && !isLoading && (
            <View className="mt-4 rounded-[32px] bg-white p-6 dark:bg-gray-900">
              <View className="items-center">
                <View className="h-20 w-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                  <MaterialCommunityIcons
                    name="clipboard-alert-outline"
                    size={48}
                    color={colors.textTertiary}
                  />
                </View>

                <Text
                  className="mt-4 text-center text-base leading-6 text-gray-500 dark:text-gray-400"
                  style={{ textAlign: "center" }}
                >
                  {t("mockTest.start.unavailable")}
                </Text>
              </View>
            </View>
          )}

          {config && (
            <>
              <View className="mt-2 rounded-[32px] bg-white p-5 dark:bg-gray-900">
                <View
                  className="items-center justify-between"
                  style={{ flexDirection: direction.rowDirection }}
                >
                  <View className="flex-1">
                    <Text
                      className="text-xs font-bold uppercase tracking-[2px] text-gray-400"
                      style={{ textAlign: direction.textAlign }}
                    >
                      {hasActiveMobileSubscription
                        ? t("mockTest.start.readyLabel", {
                            defaultValue: "Ready to start",
                          })
                        : t("mockTest.start.freeAccessLabel", {
                            defaultValue: "Free access",
                          })}
                    </Text>

                    <Text
                      className="mt-2 text-2xl font-extrabold text-gray-950 dark:text-white"
                      style={{ textAlign: direction.textAlign }}
                    >
                      {hasActiveMobileSubscription
                        ? t("mockTest.start.premiumIncluded", {
                            defaultValue: "Mock tests included",
                          })
                        : t("mockTest.start.freeTestsRemaining", {
                            count: freeTestsRemaining,
                            defaultValue:
                              freeTestsRemaining === 1
                                ? "1 free test remaining"
                                : "{{count}} free tests remaining",
                          })}
                    </Text>

                    {/* <Text
                      className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400"
                      style={{ textAlign: direction.textAlign }}
                    >
                      {t("mockTest.start.realTestStyle", {
                        defaultValue:
                          "Practise under timed conditions with official-style questions.",
                      })}
                    </Text> */}
                  </View>

                  <View className="h-16 w-16 items-center justify-center rounded-3xl bg-brand-primary/10">
                    <MaterialCommunityIcons
                      name="timer-sand"
                      size={32}
                      color={brandColors.primary}
                    />
                  </View>
                </View>
              </View>

              <View className="mt-4">
                <View className="flex-row gap-3">
                  <StatCard
                    icon="file-document-outline"
                    label={t("mockTest.start.totalQuestions")}
                    value={String(config.totalQuestions)}
                    direction={direction}
                  />

                  <StatCard
                    icon="clock-outline"
                    label={t("mockTest.start.duration")}
                    value={`${config.durationMinutes} ${t(
                      "mockTest.common.min",
                    )}`}
                    direction={direction}
                  />
                </View>

                <View className="mt-3 flex-row gap-3">
                  <StatCard
                    icon="check-circle-outline"
                    label={t("mockTest.start.passMark")}
                    value={`${config.passMark}/${config.totalQuestions}`}
                    direction={direction}
                  />

                  <StatCard
                    icon="chart-bar"
                    label={t("mockTest.start.passPercentage")}
                    value={`${config.passPercentage}%`}
                    direction={direction}
                  />
                </View>
              </View>

              <View className="mt-5 rounded-[32px] bg-white p-5 dark:bg-gray-900">
                <View
                  className="mb-4 items-center justify-between"
                  style={{ flexDirection: direction.rowDirection }}
                >
                  <View className="flex-1">
                    <Text
                      className="text-lg font-extrabold text-gray-950 dark:text-white"
                      style={{ textAlign: direction.textAlign }}
                    >
                      {t("mockTest.start.instructionsTitle")}
                    </Text>

                    <Text
                      className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400"
                      style={{ textAlign: direction.textAlign }}
                    >
                      {t("mockTest.start.instructionsSubtitle", {
                        defaultValue:
                          "Before you begin, here is how the mock test works.",
                      })}
                    </Text>
                  </View>

                  <View className="h-11 w-11 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800">
                    <MaterialCommunityIcons
                      name="clipboard-text-outline"
                      size={22}
                      color={brandColors.primary}
                    />
                  </View>
                </View>

                {[
                  t("mockTest.start.instruction1"),
                  t("mockTest.start.instruction2", {
                    minutes: config.durationMinutes,
                  }),
                  t("mockTest.start.instruction3", {
                    passMark: config.passMark,
                    passPercentage: config.passPercentage,
                  }),
                  t("mockTest.start.instruction4"),
                  t("mockTest.start.instruction5"),
                ].map((text, idx) => (
                  <InfoRow key={idx} text={text} direction={direction} />
                ))}
              </View>
            </>
          )}

          <View className="mt-6 gap-3">
            <PrimaryButton
              title={t("mockTest.start.startButton")}
              icon="play-circle"
              onPress={handleStartTest}
              disabled={!selectedLicenceCategoryId || !config}
              direction={direction}
            />

            <SecondaryButton
              title={t("mockTest.start.historyButton")}
              icon="history"
              onPress={handleViewHistory}
              direction={direction}
            />
          </View>
        </ScrollView>
      </View>
    </AppScreen>
  );
}
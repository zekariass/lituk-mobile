import { useEffect, useCallback, useState } from "react";
import { View, Text, ScrollView, ActivityIndicator, TouchableOpacity } from "react-native";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AppScreen, ErrorState, EmptyState } from "@/components/common";
import { LanguageSwitcher } from "@/components/language-switcher";
import { TrafficSignCategoryCard } from "@/components/traffic-signs";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
import { useTrafficSignsStore } from "@/store/traffic-signs";
import { useJurisdictionStore } from "@/store/jurisdiction";
import { useLanguageStore } from "@/store/language";
import { useHomeLanguages } from "@/hooks/useHomeLanguages";
import { useContentDirection } from "@/hooks/useContentDirection";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";
import { fetchTrafficSignCategories } from "@/api/traffic-signs";
import { brandColors } from "@/config";
import type { LanguageInfo } from "@/types";

type NavProp = NativeStackNavigationProp<
  HomeStackParamList,
  "TrafficSignCategoriesScreen"
>;

export function TrafficSignCategoriesScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavProp>();
  const { colors, isDark } = useResolvedTheme();
  const direction = useContentDirection();

  const jurisdiction = useJurisdictionStore((s) => s.jurisdiction);
  const jurisdictionId = jurisdiction?.id ?? null;

  const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
  const language = useLanguageStore((s) => s.language);
  const selectLanguage = useLanguageStore((s) => s.selectLanguage);

  const categories = useTrafficSignsStore((s) => s.categories);
  const setCategories = useTrafficSignsStore((s) => s.setCategories);
  const isLoading = useTrafficSignsStore((s) => s.isLoading);
  const setIsLoading = useTrafficSignsStore((s) => s.setIsLoading);
  const error = useTrafficSignsStore((s) => s.error);
  const setError = useTrafficSignsStore((s) => s.setError);

  const { languages } = useHomeLanguages();
  const [hasLoaded, setHasLoaded] = useState(false);

  const fetchCategories = useCallback(async () => {
    if (!jurisdictionId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchTrafficSignCategories(jurisdictionId);
      setCategories(data);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : t("trafficSigns.categories.failedToLoad");
      setError(message);
    } finally {
      setIsLoading(false);
      setHasLoaded(true);
    }
  }, [jurisdictionId, setCategories, setIsLoading, setError, t]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleCategoryPress = useCallback(
    (categoryId: number) => {
      navigation.navigate("TrafficSignDetailScreen", { categoryId });
    },
    [navigation],
  );

  const handleLanguageSelect = useCallback(
    (lang: LanguageInfo) => {
      selectLanguage(lang.id, lang.code, lang.direction);
    },
    [selectLanguage],
  );

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // Loading state (also show loading before initial fetch completes)
  if (isLoading || !hasLoaded) {
    return (
      <AppScreen>
        <View className="flex-1 items-center justify-center p-6">
          <ActivityIndicator size="large" color={brandColors.primary} />
          <Text
            className="mt-4 text-base text-gray-500 dark:text-gray-400"
            style={{ textAlign: direction.textAlign, writingDirection: direction.writingDirection }}
          >
            {t("trafficSigns.categories.loading")}
          </Text>
        </View>
      </AppScreen>
    );
  }

  // Error state
  if (error && !isLoading) {
    return (
      <AppScreen>
        <ErrorState
          icon="alert-circle"
          title={t("trafficSigns.categories.failedToLoad")}
          message={error}
          onRetry={fetchCategories}
        />
      </AppScreen>
    );
  }

  // No jurisdiction
  if (!jurisdictionId) {
    return (
      <AppScreen>
        <EmptyState
          title={t("categories.missingJurisdictionTitle")}
          message={t("categories.missingJurisdictionMessage")}
        />
      </AppScreen>
    );
  }

  // Empty state
  if (!isLoading && !error && (categories ?? []).length === 0) {
    return (
      <AppScreen>
        <View className="flex-1 items-center justify-center p-6">
          <MaterialCommunityIcons
            name="alert-outline"
            size={56}
            color={colors.textTertiary}
          />
          <Text
            className="mt-4 text-center text-xl font-bold text-gray-900 dark:text-white"
            style={{ writingDirection: direction.writingDirection }}
          >
            {t("trafficSigns.categories.emptyTitle")}
          </Text>
          <Text
            className="mt-2 text-center text-base text-gray-500 dark:text-gray-400"
            style={{ writingDirection: direction.writingDirection }}
          >
            {t("trafficSigns.categories.emptyDescription")}
          </Text>
        </View>
      </AppScreen>
    );
  }

  // Data available
  return (
    <AppScreen edges={["top", "left", "right"]}>
      {/* Sticky header row with back + title */}
      <View
        className="flex-row items-center px-4 py-3"
        style={{
          flexDirection: direction.isRTL ? "row-reverse" : "row",
          backgroundColor: isDark ? "#0F172A" : "#FFFFFF",
          borderBottomWidth: 1,
          borderBottomColor: isDark ? "#334155" : "#E2E8F0",
        }}
      >
        {/* Back button */}
        <TouchableOpacity
          onPress={handleBack}
          activeOpacity={0.7}
          className="flex-row items-center"
          style={{ flexDirection: direction.isRTL ? "row-reverse" : "row" }}
        >
          <MaterialCommunityIcons
            name={direction.isRTL ? "chevron-right" : "chevron-left"}
            size={24}
            color={brandColors.primary}
          />
          <Text
            className="text-sm font-semibold"
            style={{ color: brandColors.primary, writingDirection: direction.writingDirection }}
          >
            {t("trafficSigns.detail.backToCategories")}
          </Text>
        </TouchableOpacity>

        {/* Title */}
        <View
          className="flex-1 flex-row items-center"
          style={{ flexDirection: direction.isRTL ? "row-reverse" : "row", justifyContent: "center" }}
        >
          <MaterialCommunityIcons
            name="car-side"
            size={24}
            color={brandColors.primary}
          />
          <Text
            className="text-xl font-bold text-gray-900 dark:text-white"
            style={{
              textAlign: direction.textAlign,
              writingDirection: direction.writingDirection,
              [direction.isRTL ? 'marginRight' : 'marginLeft']: 8,
            }}
          >
            {t("trafficSigns.categories.title")}
          </Text>
        </View>

        {/* Spacer to balance the back button */}
        <View style={{ width: 80 }} />
      </View>

      {/* Language Switcher — sticky below header */}
      {languages.length > 0 && (
        <View style={{ paddingHorizontal: 16, paddingTop: 2, paddingBottom: 4 }}>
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
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Category list */}
        {(categories ?? [])
          .filter((c) => c.isActive !== false)
          .map((category) => (
            <TrafficSignCategoryCard
              key={category.id}
              category={category}
              selectedLanguage={language}
              isRTL={direction.isRTL}
              viewAllLabel={t("trafficSigns.categories.viewAll")}
              onPress={() => handleCategoryPress(category.id)}
            />
          ))}
      </ScrollView>
    </AppScreen>
  );
}

import { useEffect, useCallback, useState, useRef, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  PanResponder,
  useWindowDimensions,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import RenderHtml from "react-native-render-html";
import { AppScreen, ErrorState } from "@/components/common";
import { LanguageSwitcher } from "@/components/language-switcher";
import {
  SignProgressBar,
  GalleryTabs,
  SignLightboxModal,
  SignDotIndicators,
} from "@/components/traffic-signs";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
import { useTrafficSignsStore } from "@/store/traffic-signs";
import { useLanguageStore } from "@/store/language";
import { useHomeLanguages } from "@/hooks/useHomeLanguages";
import { useContentDirection } from "@/hooks/useContentDirection";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";
import { fetchTrafficSignsByCategory } from "@/api/traffic-signs";
import { getAssetUrl } from "@/utils/asset-url";
import { getSignDescription } from "@/utils/traffic-sign-utils";
import { brandColors } from "@/config";
import type {
  TrafficSignAsset,
  TrafficSignViewMode,
  TrafficSignGalleryTab,
} from "@/types/traffic-signs";
import type { LanguageInfo } from "@/types";

type DetailNavProp = NativeStackNavigationProp<
  HomeStackParamList,
  "TrafficSignDetailScreen"
>;
type DetailRouteProp = RouteProp<HomeStackParamList, "TrafficSignDetailScreen">;

const PAGE_SIZE = 10;
const MIN_SWIPE_DISTANCE = 50;

export function TrafficSignDetailScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<DetailNavProp>();
  const route = useRoute<DetailRouteProp>();
  const { categoryId } = route.params;
  const { width: screenWidth } = useWindowDimensions();
  const { colors, isDark } = useResolvedTheme();
  const direction = useContentDirection();

  const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
  const language = useLanguageStore((s) => s.language);
  const selectLanguage = useLanguageStore((s) => s.selectLanguage);

  const signs = useTrafficSignsStore((s) => s.signs);
  const currentSignIndex = useTrafficSignsStore((s) => s.currentSignIndex);
  const currentPage = useTrafficSignsStore((s) => s.currentPage);
  const totalPages = useTrafficSignsStore((s) => s.totalPages);
  const isLoading = useTrafficSignsStore((s) => s.isLoading);
  const error = useTrafficSignsStore((s) => s.error);
  const setSigns = useTrafficSignsStore((s) => s.setSigns);
  const appendSigns = useTrafficSignsStore((s) => s.appendSigns);
  const setCurrentCategoryId = useTrafficSignsStore((s) => s.setCurrentCategoryId);
  const nextSign = useTrafficSignsStore((s) => s.nextSign);
  const previousSign = useTrafficSignsStore((s) => s.previousSign);
  const setIsLoading = useTrafficSignsStore((s) => s.setIsLoading);
  const setError = useTrafficSignsStore((s) => s.setError);
  const getCurrentSign = useTrafficSignsStore((s) => s.getCurrentSign);
  const reset = useTrafficSignsStore((s) => s.reset);

  const { languages } = useHomeLanguages();

  // Local state
  const [lightboxAsset, setLightboxAsset] = useState<TrafficSignAsset | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [viewMode, setViewMode] = useState<TrafficSignViewMode>("card");
  const [galleryTab, setGalleryTab] = useState<TrafficSignGalleryTab>("additional");

  // Derived values
  const currentSign = getCurrentSign();
  const canGoNext =
    currentSignIndex < signs.length - 1 || currentPage < totalPages - 1;
  const canGoPrevious = currentSignIndex > 0;
  const progress =
    signs.length > 0 ? ((currentSignIndex + 1) / signs.length) * 100 : 0;
  const additionalAssets = currentSign?.additionalAssets ?? [];
  const realLifeAssets = currentSign?.realLifeAssets ?? [];
  const hasAnyAssets = additionalAssets.length > 0 || realLifeAssets.length > 0;

  // Initial fetch
  useEffect(() => {
    if (!categoryId) return;
    let cancelled = false;

    setCurrentCategoryId(categoryId);
    setIsLoading(true);
    setError(null);

    (async () => {
      try {
        const data = await fetchTrafficSignsByCategory(categoryId, 0, PAGE_SIZE);
        if (!cancelled) {
          setSigns(data.content, data.page.number, data.page.totalPages);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : t("trafficSigns.detail.failedToLoad");
          setError(message);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-select gallery tab when sign changes
  useEffect(() => {
    if (!currentSign) return;
    const addLen = currentSign.additionalAssets?.length ?? 0;
    const rlLen = currentSign.realLifeAssets?.length ?? 0;
    if (addLen > 0) {
      setGalleryTab("additional");
    } else if (rlLen > 0) {
      setGalleryTab("reallife");
    }
  }, [currentSign]);

  // Fetch next page
  const fetchNextPage = useCallback(async () => {
    if (isLoadingMore || currentPage >= totalPages - 1) return;
    setIsLoadingMore(true);
    try {
      const data = await fetchTrafficSignsByCategory(
        categoryId,
        currentPage + 1,
        PAGE_SIZE,
      );
      appendSigns(data.content, data.page.number, data.page.totalPages);
    } catch {
      // Keep current sign visible, don't crash
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, currentPage, totalPages, categoryId, appendSigns]);

  // Handle next with page fetch
  const handleNext = useCallback(async () => {
    if (currentSignIndex < signs.length - 1) {
      nextSign();
    } else if (currentPage < totalPages - 1) {
      await fetchNextPage();
      // After append, the store will have more signs, advance
      nextSign();
    }
  }, [currentSignIndex, signs.length, currentPage, totalPages, nextSign, fetchNextPage]);

  const handlePrevious = useCallback(() => {
    if (canGoPrevious) previousSign();
  }, [canGoPrevious, previousSign]);

  const handleBackToCategories = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleLanguageSelect = useCallback(
    (lang: LanguageInfo) => {
      selectLanguage(lang.id, lang.code, lang.direction);
    },
    [selectLanguage],
  );

  // Swipe gesture via PanResponder — use refs to avoid stale closures
  const handleNextRef = useRef(handleNext);
  const handlePreviousRef = useRef(handlePrevious);
  handleNextRef.current = handleNext;
  handlePreviousRef.current = handlePrevious;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        const { dx, dy } = gestureState;
        return Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10;
      },
      onPanResponderRelease: (_, gestureState) => {
        const { dx } = gestureState;
        if (Math.abs(dx) < MIN_SWIPE_DISTANCE) return;
        if (dx < 0) {
          // Swipe left → next
          handleNextRef.current();
        } else {
          // Swipe right → previous
          handlePreviousRef.current();
        }
      },
    }),
  ).current;

  // Retry fetch
  const retryFetch = useCallback(() => {
    if (!categoryId) return;
    setIsLoading(true);
    setError(null);
    (async () => {
      try {
        const data = await fetchTrafficSignsByCategory(categoryId, 0, PAGE_SIZE);
        setSigns(data.content, data.page.number, data.page.totalPages);
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : t("trafficSigns.detail.failedToLoad");
        setError(message);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [categoryId, setSigns, setIsLoading, setError, t]);

  // HTML base style for descriptions
  const htmlBaseStyle = useMemo(
    () => ({
      color: isDark ? "#F8FAFC" : "#0F172A",
      fontSize: Math.round(16 * (screenWidth >= 768 ? 1.3 : 1)),
      lineHeight: Math.round(24 * (screenWidth >= 768 ? 1.3 : 1)),
      writingDirection: direction.isRTL ? ("rtl" as const) : ("ltr" as const),
      textAlign: direction.textAlign,
    }),
    [isDark, direction, screenWidth],
  );

  const htmlTagStyles = useMemo(
    () => ({
      p: { marginTop: 0, marginBottom: 8 },
      b: { fontWeight: "700" as const },
      strong: { fontWeight: "700" as const },
    }),
    [],
  );

  // ── Loading state ──
  if (isLoading) {
    return (
      <AppScreen>
        <View className="flex-1 items-center justify-center p-6">
          <MaterialCommunityIcons
            name="shield-check"
            size={48}
            color={brandColors.primary}
          />
          <Text
            className="mt-4 text-base text-gray-500 dark:text-gray-400"
            style={{ textAlign: direction.textAlign, writingDirection: direction.writingDirection }}
          >
            {t("trafficSigns.detail.loading")}
          </Text>
          <View className="mt-4 w-48">
            <SignProgressBar progress={30} />
          </View>
        </View>
      </AppScreen>
    );
  }

  // ── Error state ──
  if (error) {
    return (
      <AppScreen>
        <ErrorState
          icon="alert-circle"
          title={t("trafficSigns.detail.failedToLoad")}
          message={error}
          onRetry={retryFetch}
        />
        <TouchableOpacity
          onPress={handleBackToCategories}
          className="mx-auto mb-8 rounded-lg px-6 py-3"
          style={{ backgroundColor: isDark ? "#1E293B" : "#F1F5F9" }}
        >
          <Text
            style={{ color: brandColors.primary, writingDirection: direction.writingDirection }}
            className="font-semibold"
          >
            {t("trafficSigns.detail.backToCategories")}
          </Text>
        </TouchableOpacity>
      </AppScreen>
    );
  }

  // ── No signs / empty ──
  if (!currentSign) {
    return (
      <AppScreen>
        <View className="flex-1 items-center justify-center p-6">
          <MaterialCommunityIcons
            name="alert-outline"
            size={48}
            color={colors.textTertiary}
          />
          <Text
            className="mt-4 text-center text-xl font-bold text-gray-900 dark:text-white"
            style={{ writingDirection: direction.writingDirection }}
          >
            {t("trafficSigns.detail.noSignsTitle")}
          </Text>
          <Text
            className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400"
            style={{ writingDirection: direction.writingDirection }}
          >
            {t("trafficSigns.detail.noSignsDescription")}
          </Text>
          <TouchableOpacity
            onPress={handleBackToCategories}
            className="mt-6 rounded-lg px-6 py-3"
            style={{ backgroundColor: brandColors.primary }}
          >
            <Text
              className="font-semibold text-white"
              style={{ writingDirection: direction.writingDirection }}
            >
              {t("trafficSigns.detail.backToCategories")}
            </Text>
          </TouchableOpacity>
        </View>
      </AppScreen>
    );
  }

  // ── Main view ──
  const signImageUrl = getAssetUrl(currentSign.signAsset?.url);
  const descriptionHtml = getSignDescription(currentSign, language);
  const signImageSize = viewMode === "immersive" ? 300 : 200;

  return (
    <AppScreen edges={["top", "left", "right"]}>
      {/* Top bar */}
      <View className="px-4 pb-1 pt-1">
        {/* Row 1: Back, counter, view mode */}
        <View
          className="flex-row items-center justify-between"
          style={{ flexDirection: direction.isRTL ? "row-reverse" : "row" }}
        >
          {/* Back */}
          <TouchableOpacity
            onPress={handleBackToCategories}
            className="flex-row items-center"
            style={{ flexDirection: direction.isRTL ? "row-reverse" : "row" }}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons
              name={direction.isRTL ? "chevron-right" : "chevron-left"}
              size={22}
              color={brandColors.primary}
            />
            <Text
              className="text-sm font-semibold"
              style={{ color: brandColors.primary, writingDirection: direction.writingDirection }}
            >
              {t("trafficSigns.detail.backToCategories")}
            </Text>
          </TouchableOpacity>

          {/* Counter */}
          <View className="flex-row items-center">
            <Text className="text-lg font-bold" style={{ color: brandColors.primary, writingDirection: direction.writingDirection }}>
              {currentSignIndex + 1}
            </Text>
            <Text className="text-lg text-gray-400 dark:text-gray-500" style={{ writingDirection: direction.writingDirection }}>
              {" "}/ {signs.length}
            </Text>
          </View>

          {/* View mode toggle */}
          <View
            className="flex-row rounded-lg"
            style={{ backgroundColor: isDark ? "#1E293B" : "#F1F5F9" }}
          >
            <TouchableOpacity
              onPress={() => setViewMode("card")}
              className="rounded-lg px-2 py-1.5"
              style={{
                backgroundColor:
                  viewMode === "card"
                    ? isDark
                      ? "#334155"
                      : "#FFFFFF"
                    : "transparent",
              }}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons
                name="view-grid-outline"
                size={18}
                color={
                  viewMode === "card" ? brandColors.primary : colors.textTertiary
                }
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setViewMode("immersive")}
              className="rounded-lg px-2 py-1.5"
              style={{
                backgroundColor:
                  viewMode === "immersive"
                    ? isDark
                      ? "#334155"
                      : "#FFFFFF"
                    : "transparent",
              }}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons
                name="eye-outline"
                size={18}
                color={
                  viewMode === "immersive"
                    ? brandColors.primary
                    : colors.textTertiary
                }
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Row 2: Language switcher */}
        {languages.length > 0 && (
          <View className="mt-2">
            <LanguageSwitcher
              languages={languages}
              selectedLanguageId={selectedLanguageId}
              onSelectLanguage={handleLanguageSelect}
            />
          </View>
        )}
      </View>

      {/* Progress bar */}
      <View className="px-4 py-1">
        <SignProgressBar progress={progress} />
      </View>

      {/* Scrollable content with swipe */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
        {...panResponder.panHandlers}
      >
        {/* Sign + Description card */}
        <View
          className="mt-3 overflow-hidden rounded-xl border"
          style={{
            backgroundColor: isDark ? "#1E293B" : "#FFFFFF",
            borderColor: isDark ? "#334155" : "#E2E8F0",
          }}
        >
          {/* Sign image area */}
          <View className="items-center px-4 pb-3 pt-4">
            {/* Badge */}
            {/* <View
              className="mb-3 self-start rounded px-2 py-0.5"
              style={{ backgroundColor: isDark ? "#0D3B2E" : "#ECFDF5" }}
            > */}
              {/* <Text
                className="text-xs font-bold uppercase"
                style={{ color: brandColors.primary }}
              >
                {t("trafficSigns.detail.signLabel", {
                  number: currentSignIndex + 1,
                  defaultValue: `SIGN #${currentSignIndex + 1}`,
                })}
              </Text> */}
            {/* </View> */}

            {/* Sign image */}
            {signImageUrl ? (
              <Image
                source={{ uri: signImageUrl }}
                style={{ width: signImageSize, height: signImageSize }}
                resizeMode="contain"
              />
            ) : (
              <View
                className="items-center justify-center rounded-lg"
                style={{
                  width: signImageSize,
                  height: signImageSize,
                  backgroundColor: isDark ? "#334155" : "#dee5ee",
                }}
              >
                <MaterialCommunityIcons
                  name="alert-outline"
                  size={48}
                  color={colors.textTertiary}
                />
              </View>
            )}
          </View>

          {/* Divider */}
          <View
            className="mx-4 h-px"
            style={{ backgroundColor: isDark ? "#334155" : "#E2E8F0" }}
          />

          {/* Description area */}
          <View className="px-4 pb-4 pt-3">
            <Text
              className="mb-2 text-xs font-bold uppercase tracking-wider"
              style={{
                color: colors.textTertiary,
                textAlign: direction.textAlign,
                writingDirection: direction.writingDirection,
              }}
            >
              {t("trafficSigns.detail.explanation")}
            </Text>
            {descriptionHtml ? (
              <RenderHtml
                contentWidth={screenWidth - 64}
                source={{ html: descriptionHtml }}
                baseStyle={htmlBaseStyle}
                tagsStyles={htmlTagStyles}
              />
            ) : null}
          </View>
        </View>

        {/* Gallery tabs */}
        {hasAnyAssets && (
          <GalleryTabs
            additionalAssets={additionalAssets}
            realLifeAssets={realLifeAssets}
            activeTab={galleryTab}
            onTabChange={setGalleryTab}
            onImagePress={(asset) => setLightboxAsset(asset)}
            additionalLabel={t("trafficSigns.detail.additional")}
            realLifeLabel={t("trafficSigns.detail.realLife")}
            videoLabel={t("trafficSigns.detail.video")}
          />
        )}

      </ScrollView>

      {/* Fixed navigation footer */}
      <View
        className="flex-row items-center justify-between px-4 py-3"
        style={{
          flexDirection: direction.isRTL ? "row-reverse" : "row",
          backgroundColor: isDark ? "#0F172A" : "#FFFFFF",
          borderTopWidth: 1,
          borderTopColor: isDark ? "#334155" : "#E2E8F0",
        }}
      >
        {/* Prev button */}
        <TouchableOpacity
          onPress={handlePrevious}
          disabled={!canGoPrevious}
          className="flex-row items-center rounded-lg border px-3 py-2"
          style={{
            flexDirection: direction.isRTL ? "row-reverse" : "row",
            borderColor: canGoPrevious ? brandColors.primary : colors.textTertiary,
            opacity: canGoPrevious ? 1 : 0.4,
          }}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name={direction.isRTL ? "chevron-right" : "chevron-left"}
            size={18}
            color={canGoPrevious ? brandColors.primary : colors.textTertiary}
          />
          <Text
            className="text-sm font-semibold"
            style={{
              color: canGoPrevious ? brandColors.primary : colors.textTertiary,
              writingDirection: direction.writingDirection,
            }}
          >
            {t("trafficSigns.detail.previous")}
          </Text>
        </TouchableOpacity>

        {/* Dot indicators */}
        <SignDotIndicators total={signs.length} current={currentSignIndex} />

        {/* Next button */}
        <TouchableOpacity
          onPress={handleNext}
          disabled={!canGoNext || isLoadingMore}
          className="flex-row items-center rounded-lg border px-3 py-2"
          style={{
            flexDirection: direction.isRTL ? "row-reverse" : "row",
            borderColor:
              canGoNext && !isLoadingMore
                ? brandColors.primary
                : colors.textTertiary,
            opacity: canGoNext && !isLoadingMore ? 1 : 0.4,
          }}
          activeOpacity={0.7}
        >
          {isLoadingMore ? (
            <>
              <ActivityIndicator size="small" color={brandColors.primary} />
              <Text
                className="text-sm font-semibold"
                style={{
                  color: brandColors.primary,
                  writingDirection: direction.writingDirection,
                  [direction.isRTL ? 'marginRight' : 'marginLeft']: 4,
                }}
              >
                {t("trafficSigns.detail.loadingMore")}
              </Text>
            </>
          ) : (
            <>
              <Text
                className="text-sm font-semibold"
                style={{
                  color: canGoNext ? brandColors.primary : colors.textTertiary,
                  writingDirection: direction.writingDirection,
                }}
              >
                {t("trafficSigns.detail.next")}
              </Text>
              <MaterialCommunityIcons
                name={direction.isRTL ? "chevron-left" : "chevron-right"}
                size={18}
                color={canGoNext ? brandColors.primary : colors.textTertiary}
              />
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Lightbox modal */}
      <SignLightboxModal
        asset={lightboxAsset}
        onClose={() => setLightboxAsset(null)}
      />
    </AppScreen>
  );
}

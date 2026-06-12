import { useEffect, useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Modal,
  Linking,
} from "react-native";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RouteProp } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import type {
  PurchasesOfferings,
  PurchasesPackage,
} from "react-native-purchases";
import { AppScreen, AppHeader, LoadingState, ErrorState } from "@/components/common";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuthStore } from "@/store/auth";
import { useSubscriptionStore } from "@/store/subscription";
import { useJurisdictionLanguageStore } from "@/store/jurisdiction-language";
import { useJurisdictionStore } from "@/store/jurisdiction";
import { isSDKAvailable, RC_ERROR } from "@/services/subscriptionService";
import {
  REVENUECAT_OFFERING_ID,
  REVENUECAT_PACKAGES_WITH_TRANSLATION,
  REVENUECAT_PACKAGES_WITHOUT_TRANSLATION,
} from "@/constants";
import { brandColors } from "@/config";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useHomeLanguages } from "@/hooks/useHomeLanguages";
import { useLanguageStore } from "@/store/language/languageStore";
import type { LanguageInfo } from "@/types";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";

type PaywallNav = NativeStackNavigationProp<HomeStackParamList>;
type PaywallRoute = RouteProp<HomeStackParamList, "PaywallScreen">;

type FlowState =
  | "loading"
  | "sdkUnavailable"
  | "offerings"
  | "purchasing"
  | "success"
  | "error";

function sortByPrice(packages: PurchasesPackage[]): PurchasesPackage[] {
  return [...packages].sort((a, b) => a.product.price - b.product.price);
}

function getPlanDurationLabel(
  t: TFunction,
  packageId: string,
  productId?: string,
): string {
  const source = `${packageId ?? ""} ${productId ?? ""}`.toLowerCase();

  if (source.includes("lifetime")) {
    return t("subscriptions.planDurationLifetime");
  }

  const match = source.match(/(?:_|-|:)(\d+)(?:_|-)(day|week|month|year)s?\b/);

  if (!match) {
    return "";
  }

  const amount = Number(match[1]);
  const unit = match[2];

  const unitLabelMap: Record<string, string> = {
    day: t("subscriptions.planDurationDay"),
    week: t("subscriptions.planDurationWeek"),
    month: t("subscriptions.planDurationMonth"),
    year: t("subscriptions.planDurationYear"),
  };

  const unitLabel = unitLabelMap[unit] ?? unit;

  return `${amount} ${unitLabel}${amount > 1 ? "s" : ""}`;
}

export function PaywallScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<PaywallNav>();
  const route = useRoute<PaywallRoute>();
  const fromCategories = route.params?.fromCategories;

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isGuest = useAuthStore((s) => s.isGuest);
  const userId = useAuthStore((s) => s.userId);
  const isPremium = useSubscriptionStore((s) => s.isPremium);

  if (__DEV__) {
    console.log("[Paywall] Current userId:", userId);
  }

  const jurisdictionId = useJurisdictionStore((s) => s.jurisdiction?.id ?? null);
  const jurisdictionLanguages = useJurisdictionLanguageStore((s) => s.languages);
  const fetchJurisdictionLanguages = useJurisdictionLanguageStore(
    (s) => s.fetchJurisdictionLanguages,
  );

  useEffect(() => {
    if (jurisdictionId && jurisdictionLanguages.length === 0) {
      fetchJurisdictionLanguages(jurisdictionId);
    }
  }, [jurisdictionId, jurisdictionLanguages.length, fetchJurisdictionLanguages]);

  const primaryLanguageName = jurisdictionLanguages.find((l) => l.isPrimary)?.displayName ?? "";
  const allLanguageNames = jurisdictionLanguages.map((l) => l.displayName).join(", ");

  // Language switcher state
  const { languages, isLoading: languagesLoading } = useHomeLanguages();
  const selectedLanguageId = useLanguageStore((s) => s.selectedLanguageId);
  const selectLanguage = useLanguageStore((s) => s.selectLanguage);
  const handleLanguageSelect = useCallback(
    (lang: LanguageInfo) => {
      selectLanguage(lang.id, lang.code, lang.direction);
    },
    [selectLanguage],
  );

  const {
    resolveIdentityForPaywall,
    fetchOfferings,
    purchase,
    restore,
    sdkAvailable,
  } = useSubscription();

  const [flowState, setFlowState] = useState<FlowState>("loading");
  const [offerings, setOfferings] = useState<PurchasesOfferings | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [showGuestDialog, setShowGuestDialog] = useState(false);
  const pendingActionRef = useRef<"purchase" | "restore" | null>(null);
  const pendingPackageRef = useRef<PurchasesPackage | null>(null);

  // ── If already premium, show success immediately ───────────────────
  useEffect(() => {
    if (isPremium) {
      setFlowState("success");
    }
  }, [isPremium]);

  // ── Load offerings on mount ────────────────────────────────────────
  useEffect(() => {
    if (isPremium) return;

    if (!sdkAvailable) {
      setFlowState("sdkUnavailable");
      return;
    }

    loadOfferingsFlow();
  }, [sdkAvailable, isPremium]);

  const loadOfferingsFlow = useCallback(async () => {
    setFlowState("loading");
    setErrorCode(null);

    try {
      const result = await resolveIdentityForPaywall();

      // CASE C: signed-out registered metadata → prompt sign in
      if (result.case === "signedOutWithMetadata") {
        Alert.alert(
          t("subscriptions.signInRequiredTitle"),
          t("subscriptions.signInRequiredMessage"),
          [
            {
              text: t("subscriptions.cancel"),
              style: "cancel",
              onPress: () => navigation.goBack(),
            },
            {
              text: t("subscriptions.signInToContinue"),
              onPress: () => {
                navigation.navigate("SignInScreen");
              },
            },
          ],
        );
        return;
      }

      // CASE D: no session — create guest first (handled by navigation flow)
      if (result.case === "noSession") {
        // Navigate back — the app startup flow will create a guest
        navigation.goBack();
        return;
      }

      // CASE A or B: we have a userId
      if (!result.userId) {
        setErrorCode(RC_ERROR.NOT_CONFIGURED);
        setFlowState("error");
        return;
      }

      const offeringsResult = await fetchOfferings();
      setOfferings(offeringsResult);
      setFlowState("offerings");
    } catch (err: unknown) {
      const code =
        err && typeof err === "object" && "code" in err
          ? (err as { code: string }).code
          : RC_ERROR.NO_OFFERINGS;
      setErrorCode(code);
      setFlowState("error");
    }
  }, [resolveIdentityForPaywall, fetchOfferings, navigation, t]);

  // ── Handle package purchase ────────────────────────────────────────
  const handlePurchase = useCallback(
    async (pkg: PurchasesPackage) => {
      // CASE B: guest → show warning dialog
      if (isGuest) {
        pendingActionRef.current = "purchase";
        pendingPackageRef.current = pkg;
        setShowGuestDialog(true);
        return;
      }

      setFlowState("purchasing");
      const success = await purchase(pkg);
      if (success) {
        setFlowState("success");
      } else {
        setFlowState("offerings");
      }
    },
    [isGuest, purchase],
  );

  // ── Handle restore ─────────────────────────────────────────────────
  const handleRestore = useCallback(async () => {
    if (isGuest) {
      pendingActionRef.current = "restore";
      setShowGuestDialog(true);
      return;
    }

    setIsRestoring(true);
    const success = await restore();
    setIsRestoring(false);

    if (success) {
      Alert.alert(t("common.success"), t("subscriptions.premiumActive"));
      setFlowState("success");
    } else {
      Alert.alert(t("subscriptions.noActivePurchases"));
    }
  }, [isGuest, restore, t]);

  // ── Guest dialog: Continue as guest ────────────────────────────────
  const handleGuestContinue = useCallback(async () => {
    setShowGuestDialog(false);

    if (pendingActionRef.current === "restore") {
      setIsRestoring(true);
      const success = await restore();
      setIsRestoring(false);
      if (success) {
        Alert.alert(t("common.success"), t("subscriptions.premiumActive"));
        setFlowState("success");
      } else {
        Alert.alert(t("subscriptions.noActivePurchases"));
      }
    } else if (pendingActionRef.current === "purchase" && pendingPackageRef.current) {
      const pkg = pendingPackageRef.current;
      setFlowState("purchasing");
      const success = await purchase(pkg);
      if (success) {
        setFlowState("success");
      } else {
        setFlowState("offerings");
      }
    }

    pendingActionRef.current = null;
    pendingPackageRef.current = null;
  }, [restore, purchase, t]);

  // ── Guest dialog: Create account / Log in ──────────────────────────
  const handleGuestAuth = useCallback(() => {
    setShowGuestDialog(false);
    pendingActionRef.current = null;
    pendingPackageRef.current = null;
    navigation.navigate("AccountUpgradeScreen");
  }, [navigation]);

  // ── Legal links ─────────────────────────────────────────────────────
  const handleTerms = useCallback(() => {
    Linking.openURL("https://www.lifeintheuktestpractice.uk/terms");
  }, []);

  const handlePrivacy = useCallback(() => {
    Linking.openURL("https://www.lifeintheuktestpractice.uk/privacy");
  }, []);

  // ── Render helpers ─────────────────────────────────────────────────

  const renderSDKUnavailable = () => (
    <View className="flex-1 items-center justify-center p-8">
      <MaterialCommunityIcons name="alert-circle-outline" size={56} color="#94A3B8" />
      <Text className="mt-4 text-center text-lg font-bold text-gray-900 dark:text-white">
        {t("subscriptions.sdkUnavailable")}
      </Text>
      <Text className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
        {t("subscriptions.requiresBuild")}
      </Text>
    </View>
  );

  const renderError = () => (
    <View className="flex-1 items-center justify-center p-8">
      <ErrorState
        title={t("subscriptions.error")}
        message={errorCode === RC_ERROR.NO_OFFERINGS
          ? t("subscriptions.noOfferings")
          : errorCode === RC_ERROR.NOT_CONFIGURED
            ? t("subscriptions.notConfigured")
            : t("subscriptions.error")}
        onRetry={loadOfferingsFlow}
      />
    </View>
  );

  const handleSuccessContinue = () => {
    if (fromCategories) {
      // Pop all the way to HomeMain — same behaviour as the Profile flow.
      // Avoids navigating back to the frozen CategoriesScreen which can
      // lose navigation context when react-native-screens unfreezes it.
      navigation.reset({
        index: 0,
        routes: [{ name: "HomeMain" }],
      });
    } else {
      navigation.goBack();
    }
  };

  const renderSuccess = () => (
    <View className="flex-1 items-center justify-center p-8">
      <View
        className="mb-4 h-20 w-20 items-center justify-center rounded-full"
        style={{ backgroundColor: brandColors.primary + "20" }}
      >
        <MaterialCommunityIcons name="crown" size={44} color={brandColors.primary} />
      </View>
      <Text className="text-center text-xl font-bold text-gray-900 dark:text-white">
        {t("subscriptions.premiumActive")}
      </Text>
      {isGuest && (
        <Text className="mt-3 text-center text-sm text-amber-600 dark:text-amber-400">
          {t("subscriptions.guestPurchaseSuccess")}
        </Text>
      )}
      <TouchableOpacity
        onPress={handleSuccessContinue}
        className="mt-6 rounded-xl px-8 py-3"
        style={{ backgroundColor: brandColors.primary }}
        activeOpacity={0.8}
      >
        <Text className="text-sm font-semibold text-white">
          {t("subscriptions.continueToDashboard")}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderPackage = (pkg: PurchasesPackage) => {
    const product = pkg.product;
    const durationLabel = getPlanDurationLabel(t, pkg.identifier, product.identifier);
    const planName = durationLabel || product.title || t("subscriptions.subscriptionFallback");
    return (
      <TouchableOpacity
        key={pkg.identifier}
        onPress={() => handlePurchase(pkg)}
        className="mb-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800"
        activeOpacity={0.7}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-base font-bold text-gray-900 dark:text-white">
              {planName}
            </Text>
            {product.description ? (
              <Text className="mt-1 text-sm text-gray-500 dark:text-gray-400" numberOfLines={2}>
                {product.description}
              </Text>
            ) : null}
          </View>
          <View
            className="rounded-xl px-4 py-2"
            style={{ backgroundColor: brandColors.primary }}
          >
            <Text className="text-sm font-bold text-white">
              {product.priceString}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderPackageGroup = (
    title: string,
    subtitle: string,
    packages: PurchasesPackage[],
  ) => {
    if (packages.length === 0) return null;
    return (
      <View className="mb-4 rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
        <Text className="mb-1 text-base font-bold text-gray-900 dark:text-white">
          {title}
        </Text>
        {subtitle ? (
          <Text className="mb-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            {subtitle}
          </Text>
        ) : null}
        {packages.map(renderPackage)}
      </View>
    );
  };

  const renderOfferings = () => {
    const offering =
      offerings?.all[REVENUECAT_OFFERING_ID] ?? offerings?.current;
    const allPackages = offering?.availablePackages ?? [];

    const withTranslationPkgs = sortByPrice(
      allPackages.filter((pkg) =>
        REVENUECAT_PACKAGES_WITH_TRANSLATION.includes(pkg.identifier),
      ),
    );
    const withoutTranslationPkgs = sortByPrice(
      allPackages.filter((pkg) =>
        REVENUECAT_PACKAGES_WITHOUT_TRANSLATION.includes(pkg.identifier),
      ),
    );

    if (__DEV__) {
      const availableIds = allPackages.map((p) => p.identifier);
      for (const id of REVENUECAT_PACKAGES_WITH_TRANSLATION) {
        if (!availableIds.includes(id)) {
          console.warn(`[Paywall] Configured with_translation package "${id}" not found in offering "${offering?.identifier}"`);
        }
      }
      for (const id of REVENUECAT_PACKAGES_WITHOUT_TRANSLATION) {
        if (!availableIds.includes(id)) {
          console.warn(`[Paywall] Configured without_translation package "${id}" not found in offering "${offering?.identifier}"`);
        }
      }
    }

    return (
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View className="mb-6 mt-2 items-center">
          <View
            className="mb-3 h-16 w-16 items-center justify-center rounded-full"
            style={{ backgroundColor: brandColors.primary + "20" }}
          >
            <MaterialCommunityIcons name="crown" size={36} color={brandColors.primary} />
          </View>
          <Text className="text-center text-xl font-bold text-gray-900 dark:text-white">
            {t("subscriptions.title")}
          </Text>
        </View>

        {/* Restore */}
        <TouchableOpacity
          onPress={handleRestore}
          disabled={isRestoring}
          className="mt-4 items-center py-3 border border-yellow-500/50 dark:border-yellow-500/20 bg-yellow-500/20 dark:bg-yellow-500/20 rounded-xl mb-2"
          activeOpacity={0.7}
        >
          {isRestoring ? (
            <ActivityIndicator size="small" color={brandColors.primary} />
          ) : (
            <Text className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
              {t("subscriptions.restore")}
            </Text>
          )}
        </TouchableOpacity>

        {/* With Translation Packages */}
        {renderPackageGroup(t("subscriptions.withTranslation"), allLanguageNames, withTranslationPkgs)}

        {/* Without Translation Packages */}
        {renderPackageGroup(t("subscriptions.withoutTranslation"), primaryLanguageName, withoutTranslationPkgs)}

        {/* Legal Links */}
        <View className="mt-6 items-center">
          <Text className="text-xs text-gray-500 dark:text-gray-400">
            <Text onPress={handleTerms} style={{ color: brandColors.primary }} className="underline">
              {t("info.termsAndConditions")}
            </Text>
            {" • "}
            <Text onPress={handlePrivacy} style={{ color: brandColors.primary }} className="underline">
              {t("info.privacyPolicy")}
            </Text>
          </Text>
        </View>

      </ScrollView>
    );
  };

  // ── Guest purchase warning dialog ──────────────────────────────────
  const renderGuestDialog = () => (
    <Modal visible={showGuestDialog} transparent animationType="fade">
      <View className="flex-1 items-center justify-center bg-black/50 px-6">
        <View className="w-full max-w-sm rounded-2xl bg-white p-6 dark:bg-slate-800">
          <Text className="text-center text-lg font-bold text-gray-900 dark:text-white">
            {t("subscriptions.saveYourSubscriptionTitle")}
          </Text>
          <Text className="mt-3 text-center text-sm text-gray-600 dark:text-gray-300">
            {t("subscriptions.saveYourSubscriptionMessage")}
          </Text>

          {/* Create account / Log in */}
          <TouchableOpacity
            onPress={handleGuestAuth}
            className="mt-5 rounded-xl py-3"
            style={{ backgroundColor: brandColors.primary }}
            activeOpacity={0.8}
          >
            <Text className="text-center text-sm font-semibold text-white">
              {t("subscriptions.createAccountOrLogin")}
            </Text>
          </TouchableOpacity>

          {/* Continue as guest */}
          <TouchableOpacity
            onPress={handleGuestContinue}
            className="mt-3 rounded-xl border border-yellow-200 py-3 dark:border-yellow-600 bg-yellow-500/20 dark:bg-yellow-500/30"
            activeOpacity={0.7}
          >
            <Text className="text-center text-sm font-medium text-gray-700 dark:text-gray-300">
              {t("subscriptions.continueAsGuest")}
            </Text>
          </TouchableOpacity>

          {/* Cancel */}
          <TouchableOpacity
            onPress={() => {
              setShowGuestDialog(false);
              pendingActionRef.current = null;
            }}
            className="mt-2 py-2"
            activeOpacity={0.7}
          >
            <Text className="text-center text-sm text-gray-400">
              {t("subscriptions.cancel")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <AppScreen>
      <AppHeader
        title={t("subscriptions.title")}
        onBack={() => navigation.goBack()}
      />

      {/* Language Switcher — sticky below header */}
      {!languagesLoading && languages.length > 0 && (
        <View style={{ paddingHorizontal: 20, paddingTop: 2, paddingBottom: 4 }}>
          <LanguageSwitcher
            languages={languages}
            selectedLanguageId={selectedLanguageId}
            onSelectLanguage={handleLanguageSelect}
          />
        </View>
      )}

      {flowState === "loading" && <LoadingState message={t("subscriptions.loading")} />}
      {flowState === "sdkUnavailable" && renderSDKUnavailable()}
      {flowState === "error" && renderError()}
      {flowState === "success" && renderSuccess()}
      {flowState === "purchasing" && (
        <LoadingState message={t("subscriptions.purchaseEllipsis")} />
      )}
      {flowState === "offerings" && renderOfferings()}

      {renderGuestDialog()}
    </AppScreen>
  );
}

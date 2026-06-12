import { useEffect, useCallback, useState } from "react";
import { ScrollView, TouchableOpacity, Text, Alert, ActivityIndicator, View } from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AppScreen, AppHeader } from "@/components/common";
import {
  SettingSection,
  AppearanceOptionRow,
  ToggleRow,
} from "@/components/settings";
import { useThemeStore } from "@/store/app/themeStore";
import { useNotificationStore } from "@/store/app/notificationStore";
import { useShowOriginalAndTranslationStore } from "@/store/app";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuthStore } from "@/store/auth";
import { resolveAuthCase, isSDKAvailable, RC_ERROR } from "@/services/subscriptionService";
import { brandColors } from "@/config";
import type { ThemeMode } from "@/config/theme";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
import { openStoreReviewPage } from "@/utils/store-review";

export function SettingsScreen() {
  const { t } = useTranslation();

  const themeMode = useThemeStore((s) => s.themeMode);
  const setThemeMode = useThemeStore((s) => s.setThemeMode);

  const {
    pushEnabled,
    remindersEnabled,
    marketingEnabled,
    isLoaded: notificationsLoaded,
    loadPreferences,
    setPushEnabled,
    setRemindersEnabled,
    setMarketingEnabled,
  } = useNotificationStore();

  const showOriginalAndTranslation = useShowOriginalAndTranslationStore(
    (s) => s.showOriginalAndTranslation,
  );
  const setShowOriginalAndTranslation = useShowOriginalAndTranslationStore(
    (s) => s.setShowOriginalAndTranslation,
  );

  useEffect(() => {
    loadPreferences();
  }, [loadPreferences]);

  const navigation = useNavigation<NativeStackNavigationProp<HomeStackParamList>>();
  const { restore, manageSubscription, sdkAvailable } = useSubscription();
  const [isRestoring, setIsRestoring] = useState(false);
  const [isManaging, setIsManaging] = useState(false);

  const handleThemeChange = useCallback(
    (mode: ThemeMode) => {
      setThemeMode(mode);
    },
    [setThemeMode],
  );

  const handleManageSubscription = useCallback(async () => {
    if (!sdkAvailable) {
      Alert.alert(
        t("subscriptions.sdkUnavailable"),
        t("subscriptions.requiresBuild"),
      );
      return;
    }
    setIsManaging(true);
    await manageSubscription();
    setIsManaging(false);
  }, [sdkAvailable, manageSubscription, t]);

  const handleRestorePurchases = useCallback(async () => {
    if (!sdkAvailable) {
      Alert.alert(
        t("subscriptions.sdkUnavailable"),
        t("subscriptions.requiresBuild"),
      );
      return;
    }

    const authCase = await resolveAuthCase();

    if (authCase === "signedOutWithMetadata") {
      Alert.alert(
        t("subscriptions.signInRequiredTitle"),
        t("subscriptions.signInRequiredMessage"),
        [
          { text: t("subscriptions.cancel"), style: "cancel" },
          {
            text: t("subscriptions.signInToContinue"),
            onPress: () => navigation.navigate("SignInScreen"),
          },
        ],
      );
      return;
    }

    if (authCase === "noSession") {
      Alert.alert(t("subscriptions.signInRequiredTitle"), t("subscriptions.signInRequiredMessage"));
      return;
    }

    setIsRestoring(true);
    const success = await restore();
    setIsRestoring(false);

    if (success) {
      Alert.alert(t("common.success"), t("subscriptions.premiumActive"));
    } else {
      Alert.alert(t("subscriptions.noActivePurchases"));
    }
  }, [sdkAvailable, restore, navigation, t]);

  const appearanceOptions: { mode: ThemeMode; labelKey: string }[] = [
    { mode: "system", labelKey: "settings.appearance.system" },
    { mode: "light", labelKey: "settings.appearance.light" },
    { mode: "dark", labelKey: "settings.appearance.dark" },
  ];

  return (
    <AppScreen>
      <AppHeader title={t("settings.title")} subtitle={t("settings.subtitle")} />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Appearance */}
        <SettingSection title={t("settings.appearance.title")}>
          {appearanceOptions.map((option, index) => (
            <AppearanceOptionRow
              key={option.mode}
              label={t(option.labelKey)}
              selected={themeMode === option.mode}
              onPress={() => handleThemeChange(option.mode)}
              isLast={index === appearanceOptions.length - 1}
            />
          ))}
        </SettingSection>

        {/* Content */}
        <SettingSection title={t("settings.showOriginalAndTranslation")}>
          <ToggleRow
            label={t("settings.showOriginalAndTranslation")}
            value={showOriginalAndTranslation}
            onValueChange={setShowOriginalAndTranslation}
            isLast
          />
        </SettingSection>

        {/* Notifications */}
        {/* <SettingSection
          title={t("settings.notifications.title")}
          description={t("settings.notifications.description")}
        >
          <ToggleRow
            label={t("settings.notifications.push")}
            value={notificationsLoaded ? pushEnabled : true}
            onValueChange={setPushEnabled}
          />
          <ToggleRow
            label={t("settings.notifications.reminders")}
            value={notificationsLoaded ? remindersEnabled : true}
            onValueChange={setRemindersEnabled}
          />
          <ToggleRow
            label={t("settings.notifications.marketing")}
            value={notificationsLoaded ? marketingEnabled : false}
            onValueChange={setMarketingEnabled}
            isLast
          />
        </SettingSection> */}

        {/* Subscription Management */}
        <SettingSection title={t("subscriptions.restoreTitle")}>
          {/* Manage Subscription */}
          <TouchableOpacity
            onPress={handleManageSubscription}
            disabled={isManaging}
            className="flex-row items-center justify-between rounded-xl bg-gray-50 px-4 py-3.5 dark:bg-slate-700/50"
            activeOpacity={0.7}
          >
            <View className="flex-row items-center">
              <MaterialCommunityIcons
                name="cog-outline"
                size={20}
                color={brandColors.primary}
              />
              <Text className="ml-3 text-sm font-medium text-gray-900 dark:text-white">
                {t("subscriptions.manageSubscription")}
              </Text>
            </View>
            {isManaging ? (
              <ActivityIndicator size="small" color={brandColors.primary} />
            ) : (
              <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
            )}
          </TouchableOpacity>

          {/* Restore Purchases */}
          <TouchableOpacity
            onPress={handleRestorePurchases}
            disabled={isRestoring}
            className="mt-2 flex-row items-center justify-between rounded-xl bg-gray-50 px-4 py-3.5 dark:bg-slate-700/50"
            activeOpacity={0.7}
          >
            <View className="flex-row items-center">
              <MaterialCommunityIcons
                name="restore"
                size={20}
                color={brandColors.primary}
              />
              <Text className="ml-3 text-sm font-medium text-gray-900 dark:text-white">
                {t("subscriptions.restore")}
              </Text>
            </View>
            {isRestoring ? (
              <ActivityIndicator size="small" color={brandColors.primary} />
            ) : (
              <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
            )}
          </TouchableOpacity>
        </SettingSection>

        {/* Rate Us */}
        <SettingSection title={t("settings.rateUs")}>
          <TouchableOpacity
            onPress={openStoreReviewPage}
            className="flex-row items-center justify-between rounded-xl bg-gray-50 px-4 py-3.5 dark:bg-slate-700/50"
            activeOpacity={0.7}
          >
            <View className="flex-row items-center">
              <MaterialCommunityIcons
                name="star-outline"
                size={20}
                color={brandColors.primary}
              />
              <Text className="ml-3 text-sm font-medium text-gray-900 dark:text-white">
                {t("settings.rateUs")}
              </Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
          </TouchableOpacity>
        </SettingSection>
      </ScrollView>
    </AppScreen>
  );
}

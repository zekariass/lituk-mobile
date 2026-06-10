import { useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Platform,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { CommonActions } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AppScreen, AppHeader } from "@/components/common";
import { SocialAuthButton, LegalAgreementText } from "@/components/auth";
import { useGuestUpgrade } from "@/hooks/useGuestUpgrade";
import { brandColors } from "@/config";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";

type Nav = NativeStackNavigationProp<HomeStackParamList>;

export function AccountUpgradeScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<Nav>();
  const {
    isLoading,
    error,
    upgradeWithGoogle,
    upgradeWithApple,
    clearError,
  } = useGuestUpgrade();

  /** Reset the Home stack back to root after a successful auth transition. */
  const resetToHome = useCallback(() => {
    navigation.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: "HomeMain" }] }),
    );
  }, [navigation]);

  const handleEmailUpgrade = useCallback(() => {
    clearError();
    navigation.navigate("EmailUpgradeScreen");
  }, [navigation, clearError]);

  const handleGoogle = useCallback(async () => {
    const success = await upgradeWithGoogle();
    if (success) resetToHome();
  }, [upgradeWithGoogle, resetToHome]);

  const handleApple = useCallback(async () => {
    const success = await upgradeWithApple();
    if (success) resetToHome();
  }, [upgradeWithApple, resetToHome]);

  const handleSignIn = useCallback(() => {
    clearError();
    navigation.navigate("SignInScreen");
  }, [navigation, clearError]);

  return (
    <AppScreen>
      <AppHeader
        title={t("auth.upgrade.title")}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mt-8 mb-8 items-center">
          <View
            className="h-20 w-20 items-center justify-center rounded-full"
            style={{ backgroundColor: brandColors.primary + "15" }}
          >
            <MaterialCommunityIcons
              name="account-arrow-up"
              size={40}
              color={brandColors.primary}
            />
          </View>
          {/* <Text className="mt-5 text-center text-2xl font-bold text-gray-900 dark:text-white">
            {t("auth.upgrade.heading")}
          </Text> */}
          {/* <Text className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
            {t("auth.upgrade.description")}
          </Text> */}
        </View>

        {/* Benefits */}
        <View className="mb-8 rounded-2xl border border-gray-200 bg-gray-50 p-5 dark:border-slate-700 dark:bg-slate-800">
          {(["syncData"] as const).map((key) => (
            <View key={key} className="mb-3 flex-row items-start last:mb-0">
              <MaterialCommunityIcons
                name="check-circle"
                size={20}
                color="#10B981"
              />
              <Text className="ml-3 flex-1 text-sm text-gray-700 dark:text-gray-300">
                {t(`auth.upgrade.benefit_${key}`)}
              </Text>
            </View>
          ))}
        </View>

        {/* Error banner */}
        {error && (
          <View className="mb-4 flex-row items-center rounded-xl bg-red-50 px-4 py-3 dark:bg-red-900/20">
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={18}
              color="#EF4444"
            />
            <Text className="ml-2 flex-1 text-sm text-red-600 dark:text-red-400">
              {error.startsWith("auth.") ? t(error) : error}
            </Text>
          </View>
        )}

        {/* Email upgrade option */}
        <TouchableOpacity
          onPress={handleEmailUpgrade}
          disabled={isLoading}
          activeOpacity={0.8}
          className="mb-3 items-center rounded-xl py-3.5"
          style={{ backgroundColor: brandColors.primary }}
        >
          <View className="flex-row items-center">
            <MaterialCommunityIcons name="email-outline" size={20} color="#FFFFFF" />
            <Text className="ml-2 text-base font-bold text-white">
              {t("auth.upgrade.withEmail")}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Social options */}
        {/* <View className="my-4 flex-row items-center">
          <View className="flex-1 border-b border-gray-200 dark:border-slate-700" />
          <Text className="mx-4 text-xs text-gray-400 dark:text-gray-500">
            {t("auth.signIn.orContinueWith")}
          </Text>
          <View className="flex-1 border-b border-gray-200 dark:border-slate-700" />
        </View> */}

        <View className="gap-3">
          <SocialAuthButton
            provider="google"
            label={t("auth.social.google")}
            onPress={handleGoogle}
            isLoading={isLoading}
          />
          {Platform.OS === "ios" && (
            <SocialAuthButton
              provider="apple"
              label={t("auth.social.apple")}
              onPress={handleApple}
              isLoading={isLoading}
            />
          )}
        </View>

        {/* Legal agreement */}
        <LegalAgreementText />

        {/* Already have an account? Sign In — prominent button */}
        <View className="mt-8 items-center">
          <Text className="mb-3 text-sm text-gray-500 dark:text-gray-400">
            {t("auth.upgrade.hasAccount")}
          </Text>
          <TouchableOpacity
            onPress={handleSignIn}
            activeOpacity={0.8}
            className="w-full items-center rounded-xl border-2 py-3"
            style={{ borderColor: brandColors.primary }}
          >
            <Text className="text-base font-bold" style={{ color: brandColors.primary }}>
              {t("auth.upgrade.signInLink")}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Skip / Later */}
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="mt-4 items-center"
        >
          <Text className="text-sm text-gray-400 dark:text-gray-500">
            {t("auth.upgrade.maybeLater")}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </AppScreen>
  );
}

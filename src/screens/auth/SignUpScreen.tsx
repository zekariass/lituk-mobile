import { useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useNavigation, CommonActions } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AppScreen, AppHeader } from "@/components/common";
import { SocialAuthButton, LegalAgreementText } from "@/components/auth";
import { useSocialSignIn } from "@/hooks/useSocialSignIn";
import { useAuthStore } from "@/store/auth";
import { captureGuestForMigration } from "@/services/auth/guestMigrationService";
import { brandColors } from "@/config";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";

type Nav = NativeStackNavigationProp<HomeStackParamList>;

export function SignUpScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<Nav>();
  const {
    isLoading: socialLoading,
    error: socialError,
    signInWithGoogle,
    clearError: clearSocialError,
  } = useSocialSignIn();

  const handleEmailSignUp = useCallback(() => {
    clearSocialError();
    navigation.navigate("EmailSignUpScreen");
  }, [navigation, clearSocialError]);

  const resetToHome = useCallback(() => {
    navigation.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: "HomeMain" as never }] }),
    );
  }, [navigation]);

  const handleGoogleSignUp = useCallback(async () => {
    clearSocialError();
    const success = await signInWithGoogle();
    if (success) resetToHome();
  }, [signInWithGoogle, clearSocialError, resetToHome]);

  const handleContinueAsGuest = useCallback(async () => {
    const { isGuest, userId } = useAuthStore.getState();
    await captureGuestForMigration(isGuest, userId);
    await useAuthStore.getState().markNeedsGuestRecreate();
    navigation.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: "HomeMain" as never }] }),
    );
  }, [navigation]);

  return (
    <AppScreen>
      <AppHeader
        title={t("auth.signUp.title")}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mt-6 mb-6 items-center">
          <View
            className="h-16 w-16 items-center justify-center rounded-2xl"
            style={{ backgroundColor: brandColors.primary + "15" }}
          >
            <MaterialCommunityIcons
              name="account-plus"
              size={32}
              color={brandColors.primary}
            />
          </View>
          <Text className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
            {t("auth.signUp.subtitle")}
          </Text>
        </View>

        {/* Error banner */}
        {socialError && (
          <View className="mb-4 flex-row items-center rounded-xl bg-red-50 px-4 py-3 dark:bg-red-900/20">
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={18}
              color="#EF4444"
            />
            <Text className="ml-2 flex-1 text-sm text-red-600 dark:text-red-400">
              {socialError.startsWith("auth.") ? t(socialError) : socialError}
            </Text>
          </View>
        )}

        {/* Create with Email */}
        <TouchableOpacity
          onPress={handleEmailSignUp}
          activeOpacity={0.8}
          className="mt-4 flex-row items-center justify-center rounded-xl py-3.5"
          style={{ backgroundColor: brandColors.primary }}
        >
          <MaterialCommunityIcons name="email-outline" size={20} color="#FFFFFF" />
          <Text className="ml-2 text-base font-bold text-white">
            {t("auth.signUp.createWithEmail")}
          </Text>
        </TouchableOpacity>

        {/* Create with Google */}
        <View className="mt-4">
          <SocialAuthButton
            provider="google"
            label={t("auth.social.google")}
            onPress={handleGoogleSignUp}
            isLoading={socialLoading}
          />
        </View>

        {/* Continue as Guest */}
        <TouchableOpacity
          onPress={handleContinueAsGuest}
          activeOpacity={0.8}
          className="mt-4 items-center rounded-xl border-2 py-3"
          style={{ borderColor: brandColors.primary }}
        >
          <Text className="text-lg font-medium" style={{ color: brandColors.primary }}>
            {t("auth.signIn.continueAsGuest")}
          </Text>
        </TouchableOpacity>

        {/* Sign In link */}
        <View className="my-6 flex-row items-center justify-center">
          <Text className="text-sm text-gray-500 dark:text-gray-400">
            {t("auth.signUp.hasAccount")}
          </Text>
          <TouchableOpacity onPress={() => navigation.goBack()} className="ml-1">
            <Text className="text-lg font-bold" style={{ color: brandColors.primary }}>
              {t("auth.signUp.signInLink")}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Legal agreement */}
        <LegalAgreementText />
      </ScrollView>
    </AppScreen>
  );
}

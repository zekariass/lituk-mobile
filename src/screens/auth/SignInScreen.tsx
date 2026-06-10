import { useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useNavigation, CommonActions } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AppScreen, AppHeader } from "@/components/common";
import { AuthFormInput, LegalAgreementText, SocialAuthButton } from "@/components/auth";
import { useSignIn } from "@/hooks/useSignIn";
import { useSocialSignIn } from "@/hooks/useSocialSignIn";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";
import { useAuthStore } from "@/store/auth";
import { captureGuestForMigration } from "@/services/auth/guestMigrationService";
import { isValidEmail } from "@/utils/validation";
import { brandColors } from "@/config";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";

type Nav = NativeStackNavigationProp<HomeStackParamList>;

interface SignInScreenProps {
  /** Standalone mode: rendered outside NavigationContainer (e.g. session expired). */
  standalone?: boolean;
  /** Called when sign-in succeeds in standalone mode. */
  onSuccess?: () => void;
  /** Title override for standalone mode. */
  title?: string;
  /** Subtitle override. */
  subtitle?: string;
}

export function SignInScreen({
  standalone,
  onSuccess,
  title: titleOverride,
  subtitle: subtitleOverride,
}: SignInScreenProps) {
  const { t } = useTranslation();
  const { colors } = useResolvedTheme();
  const { isLoading, error, signIn, clearError } = useSignIn();
  const {
    isLoading: socialLoading,
    error: socialError,
    signInWithGoogle,
    signInWithApple,
    clearError: clearSocialError,
  } = useSocialSignIn();

  const anyLoading = isLoading || socialLoading;
  const displayError = error || socialError;

  const nav = useNavigation<Nav>();
  const navigation = standalone ? null : nav;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);

  const validate = useCallback((): boolean => {
    clearError();
    setEmailError(null);

    if (!email.trim()) {
      setEmailError(t("auth.validation.emailRequired"));
      return false;
    }
    if (!isValidEmail(email)) {
      setEmailError(t("auth.validation.emailInvalid"));
      return false;
    }
    if (!password) {
      Alert.alert(t("auth.validation.passwordRequired"));
      return false;
    }
    return true;
  }, [email, password, clearError, t]);

  /** Reset the Home stack to root after a successful auth transition. */
  const resetToHome = useCallback(() => {
    navigation?.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: "HomeMain" as never }] }),
    );
  }, [navigation]);

  const handleSignIn = useCallback(async () => {
    if (!validate()) return;
    const success = await signIn(email, password);
    if (success) {
      if (standalone && onSuccess) {
        onSuccess();
      } else {
        resetToHome();
      }
    }
  }, [validate, signIn, email, password, standalone, onSuccess, resetToHome]);

  const handleNavigateToSignUp = useCallback(() => {
    if (navigation) {
      navigation.navigate("SignUpScreen");
    }
  }, [navigation]);

  const handleNavigateToForgotPassword = useCallback(() => {
    if (navigation) {
      navigation.navigate("ForgotPasswordScreen");
    }
  }, [navigation]);

  const screenTitle = titleOverride ?? t("auth.signIn.title");
  const screenSubtitle = subtitleOverride ?? t("auth.signIn.subtitle");

  return (
    <AppScreen>
      {!standalone && (
        <AppHeader
          title={screenTitle}
          onBack={() => navigation?.goBack()}
        />
      )}

      <KeyboardAvoidingView
        behavior="padding"
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 60 }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
          automaticallyAdjustKeyboardInsets
        >
          {/* Header */}
          <View className="mt-8 mb-8 items-center">
            <View
              className="h-16 w-16 items-center justify-center rounded-2xl"
              style={{ backgroundColor: brandColors.primary + "15" }}
            >
              <MaterialCommunityIcons
                name="login"
                size={32}
                color={brandColors.primary}
              />
            </View>
            {/* <Text className="mt-4 text-center text-2xl font-bold text-gray-900 dark:text-white">
              {screenTitle}
            </Text> */}
            {/* <Text className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
              {screenSubtitle}
            </Text> */}
          </View>

          {/* Error banner */}
          {displayError && (
            <View className="mb-4 flex-row items-center rounded-xl bg-red-50 px-4 py-3 dark:bg-red-900/20">
              <MaterialCommunityIcons
                name="alert-circle-outline"
                size={18}
                color="#EF4444"
              />
              <Text className="ml-2 flex-1 text-sm text-red-600 dark:text-red-400">
                {displayError.startsWith("auth.") ? t(displayError) : displayError}
              </Text>
            </View>
          )}

          {/* Email + Password */}
          <AuthFormInput
            label={t("auth.fields.email")}
            icon="email-outline"
            placeholder={t("auth.fields.emailPlaceholder")}
            keyboardType="email-address"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              setEmailError(null);
              clearError();
            }}
            error={emailError}
            editable={!isLoading}
          />

          <AuthFormInput
            label={t("auth.fields.password")}
            icon="lock-outline"
            placeholder={t("auth.fields.passwordPlaceholder")}
            isPassword
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              clearError();
            }}
            editable={!isLoading}
          />

          {/* Forgot password */}
          {!standalone && (
            <TouchableOpacity
              onPress={handleNavigateToForgotPassword}
              className="mb-6 self-end"
            >
              <Text className="text-sm font-medium" style={{ color: brandColors.primary }}>
                {t("auth.signIn.forgotPassword")}
              </Text>
            </TouchableOpacity>
          )}

          {/* Sign In button */}
          <TouchableOpacity
            onPress={handleSignIn}
            disabled={anyLoading}
            activeOpacity={0.8}
            className={`items-center rounded-xl py-3.5 ${anyLoading ? "opacity-70" : ""}`}
            style={{ backgroundColor: brandColors.primary }}
          >
            <Text className="text-base font-bold text-white">
              {isLoading ? t("auth.signIn.signingIn") : t("auth.signIn.signInButton")}
            </Text>
          </TouchableOpacity>

          {/* Social divider */}
          <View className="my-6 flex-row items-center">
            <View className="flex-1 border-b border-gray-200 dark:border-slate-700" />
            <Text className="mx-4 text-xs text-gray-400 dark:text-gray-500">
              {t("auth.signIn.orContinueWith")}
            </Text>
            <View className="flex-1 border-b border-gray-200 dark:border-slate-700" />
          </View>

          <View className="gap-3">
            <SocialAuthButton
              provider="google"
              label={t("auth.social.google")}
              onPress={async () => {
                clearError();
                clearSocialError();
                const success = await signInWithGoogle();
                if (success) {
                  if (standalone && onSuccess) onSuccess();
                  else resetToHome();
                }
              }}
              isLoading={socialLoading}
            />
            {Platform.OS === "ios" && (
              <SocialAuthButton
                provider="apple"
                label={t("auth.social.apple")}
                onPress={async () => {
                  clearError();
                  clearSocialError();
                  const success = await signInWithApple();
                  if (success) {
                    if (standalone && onSuccess) onSuccess();
                    else resetToHome();
                  }
                }}
                isLoading={socialLoading}
              />
            )}
          </View>

          {/* Create New Account link — only in non-standalone mode */}
          {!standalone && (
            <TouchableOpacity
              onPress={handleNavigateToSignUp}
              activeOpacity={0.8}
              className="mt-8 items-center rounded-xl border-2 py-3"
              style={{ borderColor: brandColors.primary }}
            >
              <Text className="text-base font-bold" style={{ color: brandColors.primary }}>
                {t("auth.signIn.createNewAccount")}
              </Text>
            </TouchableOpacity>
          )}

          {/* Continue as Guest — only in non-standalone mode */}
          {!standalone && (
            <TouchableOpacity
              onPress={async () => {
                const { isGuest, userId } = useAuthStore.getState();
                await captureGuestForMigration(isGuest, userId);
                await useAuthStore.getState().markNeedsGuestRecreate();
                resetToHome();
              }}
              className="mt-4 items-center items-center rounded-xl border-2 py-3"
              style={{ borderColor: brandColors.primary }}
            >
              <Text className="text-lg font-medium" style={{ color: brandColors.primary }}>
                {t("auth.signIn.continueAsGuest")}
              </Text>
            </TouchableOpacity>
          )}

          {/* Back to Home — only in non-standalone mode */}
          {/* {!standalone && (
            <TouchableOpacity
              onPress={resetToHome}
              className="mt-3 items-center"
            >
              <Text className="text-sm text-gray-400 dark:text-gray-500">
                {t("auth.signIn.backToHome")}
              </Text>
            </TouchableOpacity>
          )} */}

          {/* Legal agreement */}
          <LegalAgreementText />
        </ScrollView>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

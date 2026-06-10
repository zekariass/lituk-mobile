import { useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useNavigation, CommonActions } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AppScreen, AppHeader } from "@/components/common";
import { AuthFormInput, LegalAgreementText } from "@/components/auth";
import { useGuestUpgrade } from "@/hooks/useGuestUpgrade";
import { isValidEmail, validatePassword } from "@/utils/validation";
import { brandColors } from "@/config";

export function EmailUpgradeScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { isLoading, error, upgradeWithEmail, clearError } = useGuestUpgrade();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const validate = useCallback((): boolean => {
    clearError();
    setEmailError(null);
    setPasswordError(null);
    setConfirmError(null);

    let valid = true;

    if (!email.trim()) {
      setEmailError(t("auth.validation.emailRequired"));
      valid = false;
    } else if (!isValidEmail(email)) {
      setEmailError(t("auth.validation.emailInvalid"));
      valid = false;
    }

    const pwResult = validatePassword(password);
    if (!pwResult.valid) {
      if (pwResult.tooShort) setPasswordError(t("auth.validation.passwordTooShort"));
      else if (pwResult.missingUppercase) setPasswordError(t("auth.validation.passwordMissingUpper"));
      else if (pwResult.missingLowercase) setPasswordError(t("auth.validation.passwordMissingLower"));
      else if (pwResult.missingDigit) setPasswordError(t("auth.validation.passwordMissingDigit"));
      else if (pwResult.missingSpecial) setPasswordError(t("auth.validation.passwordMissingSpecial"));
      valid = false;
    }

    if (password !== confirmPassword) {
      setConfirmError(t("auth.validation.passwordMismatch"));
      valid = false;
    }

    return valid;
  }, [email, password, confirmPassword, clearError, t]);

  /** Reset the Home stack to root after a successful auth transition. */
  const resetToHome = useCallback(() => {
    navigation.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: "HomeMain" as never }] }),
    );
  }, [navigation]);

  const handleUpgrade = useCallback(async () => {
    if (!validate()) return;
    const success = await upgradeWithEmail(email, password, fullName || undefined);
    if (success) resetToHome();
  }, [validate, upgradeWithEmail, email, password, fullName, resetToHome]);

  return (
    <AppScreen>
      <AppHeader
        title={t("auth.upgrade.emailTitle")}
        onBack={() => navigation.goBack()}
      />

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
          <View className="mt-6 mb-6 items-center">
            <MaterialCommunityIcons
              name="email-plus-outline"
              size={48}
              color={brandColors.primary}
            />
            {/* <Text className="mt-4 text-center text-xl font-bold text-gray-900 dark:text-white">
              {t("auth.upgrade.emailHeading")}
            </Text> */}
            {/* <Text className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
              {t("auth.upgrade.emailDescription")}
            </Text> */}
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

          {/* Full Name */}
          <AuthFormInput
            label={t("auth.fields.fullName")}
            icon="account-outline"
            placeholder={t("auth.fields.fullNamePlaceholder")}
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
            editable={!isLoading}
          />

          {/* Email */}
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

          {/* Password */}
          <AuthFormInput
            label={t("auth.fields.password")}
            icon="lock-outline"
            placeholder={t("auth.fields.passwordPlaceholder")}
            isPassword
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              setPasswordError(null);
              clearError();
            }}
            error={passwordError}
            editable={!isLoading}
          />

          {/* Confirm Password */}
          <AuthFormInput
            label={t("auth.fields.confirmPassword")}
            icon="lock-check-outline"
            placeholder={t("auth.fields.confirmPasswordPlaceholder")}
            isPassword
            value={confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text);
              setConfirmError(null);
            }}
            error={confirmError}
            editable={!isLoading}
          />

          {/* Upgrade button */}
          <TouchableOpacity
            onPress={handleUpgrade}
            disabled={isLoading}
            activeOpacity={0.8}
            className={`mt-2 items-center rounded-xl py-3.5 ${isLoading ? "opacity-70" : ""}`}
            style={{ backgroundColor: brandColors.primary }}
          >
            <Text className="text-base font-bold text-white">
              {isLoading
                ? t("auth.upgrade.upgrading")
                : t("auth.upgrade.createAccountButton")}
            </Text>
          </TouchableOpacity>

          {/* Legal agreement */}
          <LegalAgreementText />
        </ScrollView>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

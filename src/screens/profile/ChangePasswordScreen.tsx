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
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AppScreen } from "@/components/common";
import { AuthFormInput } from "@/components/auth";
import { changePassword } from "@/services/auth/authService";
import { validatePassword, extractAuthError } from "@/utils/validation";
import { brandColors } from "@/config";
import type { ProfileStackParamList } from "@/navigation/ProfileStackNavigator";

type Nav = NativeStackNavigationProp<ProfileStackParamList>;

export function ChangePasswordScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<Nav>();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [currentPasswordError, setCurrentPasswordError] = useState<string | null>(null);
  const [newPasswordError, setNewPasswordError] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const clearFieldErrors = useCallback(() => {
    setCurrentPasswordError(null);
    setNewPasswordError(null);
    setConfirmPasswordError(null);
    setApiError(null);
  }, []);

  const validate = useCallback((): boolean => {
    clearFieldErrors();
    let isValid = true;

    // Current password required
    if (!currentPassword.trim()) {
      setCurrentPasswordError(t("profile.changePassword.currentPasswordRequired"));
      isValid = false;
    }

    // New password required
    if (!newPassword.trim()) {
      setNewPasswordError(t("profile.changePassword.newPasswordRequired"));
      isValid = false;
    } else {
      // Validate password complexity
      const validation = validatePassword(newPassword);
      if (!validation.valid) {
        if (validation.tooShort || validation.tooLong) {
          setNewPasswordError(t("auth.validation.passwordTooShort"));
        } else if (validation.missingUppercase) {
          setNewPasswordError(t("auth.validation.passwordMissingUpper"));
        } else if (validation.missingLowercase) {
          setNewPasswordError(t("auth.validation.passwordMissingLower"));
        } else if (validation.missingDigit) {
          setNewPasswordError(t("auth.validation.passwordMissingDigit"));
        } else if (validation.missingSpecial) {
          setNewPasswordError(t("auth.validation.passwordMissingSpecial"));
        }
        isValid = false;
      } else if (newPassword === currentPassword) {
        setNewPasswordError(t("profile.changePassword.sameAsCurrentPassword"));
        isValid = false;
      }
    }

    // Confirm password required & must match
    if (!confirmPassword.trim()) {
      setConfirmPasswordError(t("profile.changePassword.confirmPasswordRequired"));
      isValid = false;
    } else if (newPassword !== confirmPassword) {
      setConfirmPasswordError(t("profile.changePassword.passwordsMismatch"));
      isValid = false;
    }

    return isValid;
  }, [currentPassword, newPassword, confirmPassword, clearFieldErrors, t]);

  const handleSubmit = useCallback(async () => {
    if (!validate()) return;

    setIsLoading(true);
    setApiError(null);

    try {
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setApiError(extractAuthError(err, t("profile.changePassword.error")));
    } finally {
      setIsLoading(false);
    }
  }, [validate, currentPassword, newPassword, t]);

  return (
    <AppScreen>
      {/* Header */}
      <View className="px-5 pb-2 pt-3">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="mb-2 flex-row items-center"
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name="chevron-left"
            size={20}
            color={brandColors.primary}
          />
          <Text className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
            {t("profile.changePassword.backToProfile")}
          </Text>
        </TouchableOpacity>
      </View>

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
          <View className="mt-4 mb-6 items-center">
            <MaterialCommunityIcons
              name="lock-outline"
              size={48}
              color={brandColors.primary}
            />
            <Text className="mt-4 text-center text-2xl font-bold text-gray-900 dark:text-white">
              {t("profile.changePassword.title")}
            </Text>
            <Text className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
              {t("profile.changePassword.description")}
            </Text>
          </View>

          {success ? (
            <View className="items-center rounded-2xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-800 dark:bg-emerald-900/20">
              <MaterialCommunityIcons
                name="check-circle-outline"
                size={48}
                color="#10B981"
              />
              <Text className="mt-3 text-center text-base font-semibold text-gray-900 dark:text-white">
                {t("profile.changePassword.successTitle")}
              </Text>
              <Text className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
                {t("profile.changePassword.successMessage")}
              </Text>
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                className="mt-5 items-center rounded-xl px-8 py-3"
                style={{ backgroundColor: brandColors.primary }}
                activeOpacity={0.8}
              >
                <Text className="text-sm font-bold text-white">
                  {t("profile.changePassword.backToProfile")}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {apiError && (
                <View className="mb-4 flex-row items-center rounded-xl bg-red-50 px-4 py-3 dark:bg-red-900/20">
                  <MaterialCommunityIcons
                    name="alert-circle-outline"
                    size={18}
                    color="#EF4444"
                  />
                  <Text className="ml-2 flex-1 text-sm text-red-600 dark:text-red-400">
                    {apiError}
                  </Text>
                </View>
              )}

              <AuthFormInput
                label={t("profile.changePassword.currentPassword")}
                icon="lock-outline"
                placeholder={t("profile.changePassword.currentPasswordPlaceholder")}
                isPassword
                value={currentPassword}
                onChangeText={(text) => {
                  setCurrentPassword(text);
                  setCurrentPasswordError(null);
                  setApiError(null);
                }}
                error={currentPasswordError}
                editable={!isLoading}
              />

              <AuthFormInput
                label={t("profile.changePassword.newPassword")}
                icon="lock-plus-outline"
                placeholder={t("profile.changePassword.newPasswordPlaceholder")}
                isPassword
                value={newPassword}
                onChangeText={(text) => {
                  setNewPassword(text);
                  setNewPasswordError(null);
                  setApiError(null);
                }}
                error={newPasswordError}
                editable={!isLoading}
              />

              <AuthFormInput
                label={t("profile.changePassword.confirmNewPassword")}
                icon="lock-check-outline"
                placeholder={t("profile.changePassword.confirmNewPasswordPlaceholder")}
                isPassword
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  setConfirmPasswordError(null);
                  setApiError(null);
                }}
                error={confirmPasswordError}
                editable={!isLoading}
              />

              <TouchableOpacity
                onPress={handleSubmit}
                disabled={isLoading}
                activeOpacity={0.8}
                className={`mt-2 items-center rounded-xl py-3.5 ${isLoading ? "opacity-70" : ""}`}
                style={{ backgroundColor: brandColors.primary }}
              >
                <Text className="text-base font-bold text-white">
                  {isLoading
                    ? t("profile.changePassword.submitting")
                    : t("profile.changePassword.submit")}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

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
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AppScreen, AppHeader } from "@/components/common";
import { AuthFormInput } from "@/components/auth";
import { forgotPassword } from "@/services/auth/authService";
import { isValidEmail, extractAuthError } from "@/utils/validation";
import { brandColors } from "@/config";

export function ForgotPasswordScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const validate = useCallback((): boolean => {
    setEmailError(null);
    setApiError(null);

    if (!email.trim()) {
      setEmailError(t("auth.validation.emailRequired"));
      return false;
    }
    if (!isValidEmail(email)) {
      setEmailError(t("auth.validation.emailInvalid"));
      return false;
    }
    return true;
  }, [email, t]);

  const handleSubmit = useCallback(async () => {
    if (!validate()) return;

    setIsLoading(true);
    setApiError(null);

    try {
      await forgotPassword({ email: email.trim() });
      setSuccess(true);
    } catch (err) {
      setApiError(extractAuthError(err, t("auth.forgotPassword.error")));
    } finally {
      setIsLoading(false);
    }
  }, [validate, email, t]);

  return (
    <AppScreen>
      <AppHeader
        title={t("auth.forgotPassword.title")}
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
          <View className="mt-8 mb-8 items-center">
            <MaterialCommunityIcons
              name="lock-reset"
              size={48}
              color={brandColors.primary}
            />
            <Text className="mt-4 text-center text-2xl font-bold text-gray-900 dark:text-white">
              {t("auth.forgotPassword.heading")}
            </Text>
            <Text className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
              {t("auth.forgotPassword.description")}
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
                {t("auth.forgotPassword.successTitle")}
              </Text>
              <Text className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
                {t("auth.forgotPassword.successMessage")}
              </Text>
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                className="mt-5 items-center rounded-xl px-8 py-3"
                style={{ backgroundColor: brandColors.primary }}
                activeOpacity={0.8}
              >
                <Text className="text-sm font-bold text-white">
                  {t("auth.forgotPassword.backToSignIn")}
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
                label={t("auth.fields.email")}
                icon="email-outline"
                placeholder={t("auth.fields.emailPlaceholder")}
                keyboardType="email-address"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setEmailError(null);
                  setApiError(null);
                }}
                error={emailError}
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
                    ? t("auth.forgotPassword.sending")
                    : t("auth.forgotPassword.sendLink")}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

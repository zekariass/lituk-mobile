import { useRef, forwardRef, useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
  ActivityIndicator,
  Keyboard,
  type TextInputProps,
} from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { AppScreen } from "@/components/common";
import { useContactForm } from "@/hooks/useContactForm";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";
import { useContentDirection } from "@/hooks/useContentDirection";
import { brandColors } from "@/config";

export function HelpScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { colors, isDark } = useResolvedTheme();
  const direction = useContentDirection();

  const {
    isRegisteredUser,
    userEmail,
    userFullName,
    formData,
    errors,
    isSubmitting,
    submitStatus,
    errorMessage,
    handleChange,
    handleSubmit,
    returnToForm,
    resetForm,
    MAX_MESSAGE,
  } = useContactForm();

  const subjectRef = useRef<TextInput>(null);
  const messageRef = useRef<TextInput>(null);
  const scrollRef = useRef<ScrollView>(null);

  const placeholderColor = isDark ? "#6B7280" : "#9CA3AF";

  // Track keyboard height for extra bottom padding so content scrolls above keyboard
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const onShow = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const onHide = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      onShow.remove();
      onHide.remove();
    };
  }, []);

  // ── Success State ───────────────────────────────────────────────
  if (submitStatus === "success") {
    return (
      <AppScreen>
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          style={{ direction: direction.isRTL ? "rtl" : "ltr" }}
        >
          {/* Back */}
          <TouchableOpacity
            className="mt-3 flex-row items-center py-2"
            onPress={() => navigation.navigate("Home" as never)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="arrow-left" size={20} color={colors.textSecondary} />
            <Text className="ml-1 text-sm text-gray-500 dark:text-gray-400">
              {t("help.backToHome")}
            </Text>
          </TouchableOpacity>

          <View className="flex-1 items-center justify-center">
            {/* Success icon */}
            <View
              className="mb-5 h-20 w-20 items-center justify-center rounded-full"
              style={{ backgroundColor: brandColors.primary + "1A" }}
            >
              <MaterialCommunityIcons
                name="check-circle"
                size={48}
                color={brandColors.primary}
              />
            </View>

            <Text className="mb-2 text-center text-2xl font-bold text-gray-900 dark:text-white">
              {t("help.messageSentTitle")}
            </Text>
            <Text className="mb-8 text-center text-base text-gray-500 dark:text-gray-400">
              {t("help.messageSentBody")}
            </Text>

            {/* Action buttons */}
            <TouchableOpacity
              className="mb-3 w-full items-center rounded-xl py-3.5"
              style={{ backgroundColor: brandColors.primary }}
              onPress={() => navigation.navigate("Home" as never)}
              activeOpacity={0.8}
            >
              <Text className="text-base font-semibold text-white">
                {t("help.backToHome")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="w-full items-center rounded-xl border border-gray-300 py-3.5 dark:border-slate-600"
              onPress={resetForm}
              activeOpacity={0.8}
            >
              <Text className="text-base font-semibold text-gray-700 dark:text-gray-300">
                {t("help.sendAnother")}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </AppScreen>
    );
  }

  // ── Error State ─────────────────────────────────────────────────
  if (submitStatus === "error") {
    return (
      <AppScreen>
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          style={{ direction: direction.isRTL ? "rtl" : "ltr" }}
        >
          {/* Back */}
          <TouchableOpacity
            className="mt-3 flex-row items-center py-2"
            onPress={() => navigation.navigate("Home" as never)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="arrow-left" size={20} color={colors.textSecondary} />
            <Text className="ml-1 text-sm text-gray-500 dark:text-gray-400">
              {t("help.backToHome")}
            </Text>
          </TouchableOpacity>

          <View className="flex-1 items-center justify-center">
            {/* Error icon */}
            <View className="mb-5 h-20 w-20 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
              <MaterialCommunityIcons name="close-circle" size={48} color="#EF4444" />
            </View>

            <Text className="mb-2 text-center text-2xl font-bold text-gray-900 dark:text-white">
              {t("help.errorTitle")}
            </Text>
            <Text className="mb-2 text-center text-base text-gray-500 dark:text-gray-400">
              {t("help.errorSubtitle")}
            </Text>

            {errorMessage ? (
              <Text className="mb-8 text-center text-sm text-red-500 dark:text-red-400">
                {errorMessage}
              </Text>
            ) : null}

            {/* Try Again */}
            <TouchableOpacity
              className="mb-3 w-full items-center rounded-xl py-3.5"
              style={{ backgroundColor: brandColors.primary }}
              onPress={returnToForm}
              activeOpacity={0.8}
            >
              <Text className="text-base font-semibold text-white">
                {t("help.tryAgain")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="w-full items-center rounded-xl border border-gray-300 py-3.5 dark:border-slate-600"
              onPress={() => navigation.navigate("Home" as never)}
              activeOpacity={0.8}
            >
              <Text className="text-base font-semibold text-gray-700 dark:text-gray-300">
                {t("help.backToHome")}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </AppScreen>
    );
  }

  // ── Form State (idle) ───────────────────────────────────────────
  return (
    <AppScreen>
        <ScrollView
          ref={scrollRef}
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: 32 + keyboardHeight,
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          style={{ direction: direction.isRTL ? "rtl" : "ltr" }}
        >
          {/* Header */}
          <View className="mb-6 mt-4">
            <View className="mb-4 flex-row items-center">
              <MaterialCommunityIcons
                name="headset"
                size={28}
                color={brandColors.primary}
              />
              <Text className="ml-2 text-2xl font-bold text-gray-900 dark:text-white">
                {t("help.title")}
              </Text>
            </View>
            <Text className="text-base text-gray-500 dark:text-gray-400">
              {isRegisteredUser ? t("help.subtitleUser") : t("help.subtitleGuest")}
            </Text>
          </View>

          {/* Registered user badge */}
          {isRegisteredUser && (
            <View className="mb-5 flex-row items-center rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-slate-700 dark:bg-slate-800">
              <View
                className="mr-3 h-10 w-10 items-center justify-center rounded-full"
                style={{ backgroundColor: brandColors.primary + "1A" }}
              >
                <MaterialCommunityIcons
                  name="account-check"
                  size={22}
                  color={brandColors.primary}
                />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-gray-900 dark:text-white">
                  {userFullName || userEmail || "—"}
                </Text>
                <Text className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  {t("help.sendingAsRegisteredUser")}
                </Text>
              </View>
            </View>
          )}

          {/* Guest helper */}
          {!isRegisteredUser && (
            <View className="mb-5 flex-row items-center rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
              <MaterialCommunityIcons name="information-outline" size={18} color="#3B82F6" />
              <Text className="ml-2 flex-1 text-xs text-blue-700 dark:text-blue-300">
                {t("help.guestReplyByEmail")}
              </Text>
            </View>
          )}

          {/* Form card */}
          <View className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
            {/* Guest-only fields */}
            {!isRegisteredUser && (
              <>
                {/* Name */}
                <FormField
                  label={t("help.name")}
                  icon="account-outline"
                  placeholder={t("help.namePlaceholder")}
                  value={formData.guestName}
                  onChangeText={(v: string) => handleChange("guestName", v)}
                  error={errors.guestName}
                  maxLength={255}
                  returnKeyType="next"
                  onSubmitEditing={() =>
                    (subjectRef.current as TextInput | null)?.focus()
                  }
                  colors={colors}
                  isDark={isDark}
                  placeholderColor={placeholderColor}
                />

                {/* Email */}
                <FormField
                  label={t("help.email")}
                  icon="email-outline"
                  placeholder={t("help.emailPlaceholder")}
                  value={formData.guestEmail}
                  onChangeText={(v: string) => handleChange("guestEmail", v)}
                  error={errors.guestEmail}
                  maxLength={255}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  onSubmitEditing={() => subjectRef.current?.focus()}
                  colors={colors}
                  isDark={isDark}
                  placeholderColor={placeholderColor}
                />
              </>
            )}

            {/* Subject */}
            <FormField
              ref={subjectRef}
              label={t("help.subject")}
              icon="message-text-outline"
              placeholder={t("help.subjectPlaceholder")}
              value={formData.subject}
              onChangeText={(v: string) => handleChange("subject", v)}
              error={errors.subject}
              maxLength={255}
              returnKeyType="next"
              onSubmitEditing={() => messageRef.current?.focus()}
              colors={colors}
              isDark={isDark}
              placeholderColor={placeholderColor}
            />

            {/* Message */}
            <View className="mb-4">
              <Text className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {t("help.message")}
              </Text>
              <View
                className={`rounded-xl border px-3 py-2 ${
                  errors.message
                    ? "border-red-400 bg-red-50 dark:border-red-600 dark:bg-red-900/20"
                    : "border-gray-300 bg-white dark:border-slate-600 dark:bg-slate-800"
                }`}
              >
                <TextInput
                  ref={messageRef}
                  className="min-h-[120px] text-base text-gray-900 dark:text-white"
                  placeholder={t("help.messagePlaceholder")}
                  placeholderTextColor={placeholderColor}
                  value={formData.message}
                  onChangeText={(v: string) => handleChange("message", v)}
                  maxLength={MAX_MESSAGE}
                  multiline
                  textAlignVertical="top"
                  returnKeyType="default"
                />
              </View>
              <View className="mt-1 flex-row items-center justify-between">
                {errors.message ? (
                  <Text className="flex-1 text-xs text-red-500 dark:text-red-400">
                    {errors.message}
                  </Text>
                ) : (
                  <View className="flex-1" />
                )}
                <Text className="text-xs text-gray-400 dark:text-gray-500">
                  {formData.message.length.toLocaleString()} / {MAX_MESSAGE.toLocaleString()}
                </Text>
              </View>
            </View>

            {/* Submit */}
            <TouchableOpacity
              className="mb-3 flex-row items-center justify-center rounded-xl py-3.5"
              style={{
                backgroundColor: isSubmitting ? brandColors.primary + "CC" : brandColors.primary,
              }}
              onPress={handleSubmit}
              disabled={isSubmitting}
              activeOpacity={0.8}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" style={{ marginRight: 8 }} />
              ) : (
                <MaterialCommunityIcons
                  name="send"
                  size={18}
                  color="#FFFFFF"
                  style={{ marginRight: 8 }}
                />
              )}
              <Text className="text-base font-semibold text-white">
                {isSubmitting ? t("help.sending") : t("help.sendMessage")}
              </Text>
            </TouchableOpacity>

            {/* Cancel */}
            <TouchableOpacity
              className="items-center rounded-xl border border-gray-300 py-3.5 dark:border-slate-600"
              onPress={() => navigation.navigate("Home" as never)}
              disabled={isSubmitting}
              activeOpacity={0.8}
            >
              <Text className="text-base font-semibold text-gray-700 dark:text-gray-300">
                {t("help.cancel")}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
    </AppScreen>
  );
}

// ── Reusable single-line form field ───────────────────────────────

interface FormFieldProps extends Omit<TextInputProps, "style"> {
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  error?: string;
  colors: ReturnType<typeof useResolvedTheme>["colors"];
  isDark: boolean;
  placeholderColor: string;
}

const FormField = forwardRef<TextInput, FormFieldProps>(function FormField(
  { label, icon, error, colors, isDark, placeholderColor, ...rest },
  ref,
) {
  return (
    <View className="mb-4">
      <Text className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {label}
      </Text>
      <View
        className={`flex-row items-center rounded-xl border px-3 ${
          error
            ? "border-red-400 bg-red-50 dark:border-red-600 dark:bg-red-900/20"
            : "border-gray-300 bg-white dark:border-slate-600 dark:bg-slate-800"
        }`}
      >
        <MaterialCommunityIcons
          name={icon}
          size={20}
          color={error ? "#F87171" : colors.textTertiary}
          style={{ marginRight: 8 }}
        />
        <TextInput
          ref={ref}
          className="flex-1 py-3 text-base text-gray-900 dark:text-white"
          placeholderTextColor={placeholderColor}
          {...rest}
        />
      </View>
      {error && (
        <Text className="mt-1 text-xs text-red-500 dark:text-red-400">
          {error}
        </Text>
      )}
    </View>
  );
});

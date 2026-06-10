import { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  LayoutAnimation,
  Linking,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AppScreen, AppHeader } from "@/components/common";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";
import { brandColors } from "@/config";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";

type NavProp = NativeStackNavigationProp<HomeStackParamList>;

// eslint-disable-next-line @typescript-eslint/no-var-requires
const appJson = require("../../../app.json");
const APP_VERSION: string = appJson?.expo?.version ?? "1.0.0";

interface FaqItem {
  questionKey: string;
  answerKey: string;
}

const FAQ_ITEMS: FaqItem[] = [
  { questionKey: "info.faq.q1", answerKey: "info.faq.a1" },
  { questionKey: "info.faq.q2", answerKey: "info.faq.a2" },
  { questionKey: "info.faq.q3", answerKey: "info.faq.a3" },
  { questionKey: "info.faq.q4", answerKey: "info.faq.a4" },
  { questionKey: "info.faq.q5", answerKey: "info.faq.a5" },
];

export function InfoScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavProp>();
  const { colors, isDark } = useResolvedTheme();
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const toggleFaq = useCallback((index: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedFaq((prev) => (prev === index ? null : index));
  }, []);

  const handleEmail = useCallback(() => {
    Linking.openURL("mailto:info@lifeintheuktestpractice.uk");
  }, []);

  const handlePhone = useCallback(() => {
    Linking.openURL("tel:+447537848214");
  }, []);

  const handleTerms = useCallback(() => {
    Linking.openURL("https://www.lifeintheuktestpractice.uk/terms");
  }, []);

  const handlePrivacy = useCallback(() => {
    Linking.openURL("https://www.lifeintheuktestpractice.uk/privacy");
  }, []);

  return (
    <AppScreen>
      <AppHeader
        title={t("info.title")}
        subtitle={t("info.subtitle")}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Links Section ─────────────────────────────────── */}
        <Text className="mb-2 mt-4 text-base font-bold text-gray-900 dark:text-white">
          {t("info.legal")}
        </Text>
        <View className="overflow-hidden rounded-2xl bg-gray-50 dark:bg-slate-800">
          <TouchableOpacity
            className="flex-row items-center justify-between px-4 py-3.5"
            activeOpacity={0.7}
            onPress={handleTerms}
          >
            <View className="flex-row items-center gap-3">
              <MaterialCommunityIcons
                name="file-document-outline"
                size={22}
                color={brandColors.primary}
              />
              <Text className="text-base text-gray-900 dark:text-white">
                {t("info.termsAndConditions")}
              </Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={22}
              color={colors.textTertiary}
            />
          </TouchableOpacity>

          <View className="mx-4 h-px bg-gray-200 dark:bg-slate-700" />

          <TouchableOpacity
            className="flex-row items-center justify-between px-4 py-3.5"
            activeOpacity={0.7}
            onPress={handlePrivacy}
          >
            <View className="flex-row items-center gap-3">
              <MaterialCommunityIcons
                name="shield-lock-outline"
                size={22}
                color={brandColors.primary}
              />
              <Text className="text-base text-gray-900 dark:text-white">
                {t("info.privacyPolicy")}
              </Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={22}
              color={colors.textTertiary}
            />
          </TouchableOpacity>

          <View className="mx-4 h-px bg-gray-200 dark:bg-slate-700" />

          <TouchableOpacity
            className="flex-row items-center justify-between px-4 py-3.5"
            activeOpacity={0.7}
            onPress={() => navigation.navigate("AccountDeletion")}
          >
            <View className="flex-row items-center gap-3">
              <MaterialCommunityIcons
                name="account-remove-outline"
                size={22}
                color={brandColors.primary}
              />
              <Text className="text-base text-gray-900 dark:text-white">
                {t("info.accountDeletion")}
              </Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={22}
              color={colors.textTertiary}
            />
          </TouchableOpacity>

          <View className="mx-4 h-px bg-gray-200 dark:bg-slate-700" />

          <TouchableOpacity
            className="flex-row items-center justify-between px-4 py-3.5"
            activeOpacity={0.7}
            onPress={() => navigation.navigate("Acknowledgements")}
          >
            <View className="flex-row items-center gap-3">
              <MaterialCommunityIcons
                name="certificate-outline"
                size={22}
                color={brandColors.primary}
              />
              <Text className="text-base text-gray-900 dark:text-white">
                {t("info.acknowledgements")}
              </Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={22}
              color={colors.textTertiary}
            />
          </TouchableOpacity>
        </View>

        {/* ── FAQ Section ───────────────────────────────────── */}
        <Text className="mb-2 mt-6 text-base font-bold text-gray-900 dark:text-white">
          {t("info.faqTitle")}
        </Text>
        <View className="overflow-hidden rounded-2xl bg-gray-50 dark:bg-slate-800">
          {FAQ_ITEMS.map((item, index) => (
            <View key={index}>
              {index > 0 && (
                <View className="mx-4 h-px bg-gray-200 dark:bg-slate-700" />
              )}
              <TouchableOpacity
                className="flex-row items-center justify-between px-4 py-3.5"
                activeOpacity={0.7}
                onPress={() => toggleFaq(index)}
              >
                <Text className="flex-1 pr-2 text-sm font-semibold text-gray-900 dark:text-white">
                  {t(item.questionKey)}
                </Text>
                <MaterialCommunityIcons
                  name={
                    expandedFaq === index ? "chevron-up" : "chevron-down"
                  }
                  size={20}
                  color={colors.textTertiary}
                />
              </TouchableOpacity>
              {expandedFaq === index && (
                <View className="px-4 pb-3.5">
                  <Text className="text-sm leading-5 text-gray-600 dark:text-gray-400">
                    {t(item.answerKey)}
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* ── Company Info Section ──────────────────────────── */}
        <Text className="mb-2 mt-6 text-base font-bold text-gray-900 dark:text-white">
          {t("info.companyTitle")}
        </Text>
        <View className="overflow-hidden rounded-2xl bg-gray-50 dark:bg-slate-800 p-4">
          <View className="mb-4 items-center">
            <View
              className="mb-2 h-14 w-14 items-center justify-center rounded-2xl"
              style={{ backgroundColor: brandColors.primary }}
            >
              <MaterialCommunityIcons
                name="car-side"
                size={28}
                color="#FFFFFF"
              />
            </View>
            <Text className="text-lg font-bold text-gray-900 dark:text-white">
              Life In The Uk Test Practice
            </Text>
            <Text className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
              Practice. Learn. Pass.
            </Text>
          </View>

          <View className="mx-0 h-px bg-gray-200 dark:bg-slate-700 mb-3" />

          {/* Address */}
          {/* <TouchableOpacity
            className="flex-row items-start gap-3 mb-3"
            activeOpacity={0.7}
            disabled
          > */}
            {/* <MaterialCommunityIcons
              name="map-marker-outline"
              size={20}
              color={brandColors.primary}
              style={{ marginTop: 2 }}
            /> */}
            {/* <View className="flex-1">
              <Text className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {t("info.address")}
              </Text>
              <Text className="mt-0.5 text-sm text-gray-900 dark:text-white">
                {t("info.addressValue")}
              </Text>
            </View> */}
          {/* </TouchableOpacity> */}

          {/* Phone */}
          {/* <TouchableOpacity
            className="flex-row items-start gap-3 mb-3"
            activeOpacity={0.7}
            onPress={handlePhone}
          >
            <MaterialCommunityIcons
              name="phone-outline"
              size={20}
              color={brandColors.primary}
              style={{ marginTop: 2 }}
            />
            <View className="flex-1">
              <Text className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {t("info.phone")}
              </Text>
              <Text className="mt-0.5 text-sm text-gray-900 dark:text-white">
                +44 7537 848214
              </Text>
            </View>
          </TouchableOpacity> */}

          {/* Email */}
          <TouchableOpacity
            className="flex-row items-start gap-3"
            activeOpacity={0.7}
            onPress={handleEmail}
          >
            <MaterialCommunityIcons
              name="email-outline"
              size={20}
              color={brandColors.primary}
              style={{ marginTop: 2 }}
            />
            <View className="flex-1">
              <Text className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {t("info.email")}
              </Text>
              <Text className="mt-0.5 text-sm text-gray-900 dark:text-white">
                info@lifeintheuktestpractice.uk
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* ── App Version ───────────────────────────────────── */}
        <View className="mt-8 items-center pb-4">
          <MaterialCommunityIcons
            name="information-outline"
            size={20}
            color={colors.textTertiary}
          />
          <Text className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {t("info.version", { version: APP_VERSION })}
          </Text>
          <Text className="mt-0.5 text-xs text-gray-400 dark:text-gray-500">
            {t("info.madeWith")}
          </Text>
        </View>
      </ScrollView>
    </AppScreen>
  );
}

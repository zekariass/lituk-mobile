import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
import type { BottomTabParamList } from "@/navigation/BottomTabNavigator";
import {
  AppScreen,
  AppHeader,
  SectionHeading,
  Paragraph,
  BulletItem,
  LinkText,
} from "@/components/common";

export function AccountDeletionScreen() {
  const { t } = useTranslation();
  const navigation =
    useNavigation<NativeStackNavigationProp<HomeStackParamList>>();

  return (
    <AppScreen>
      <AppHeader
        title={t("info.accountDeletion")}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Registered Users ────────────────────────────── */}
        <SectionHeading>{t("info.registeredUsers")}</SectionHeading>
        <Paragraph>
          {t("info.registeredUsersDescription", { appName: t("common.appName") })}
        </Paragraph>
        <Paragraph>{t("info.deleteAccountInstructions")}</Paragraph>
        <BulletItem>
          {t("info.deleteAccountStep1", { appName: t("common.appName") })}
        </BulletItem>
        <BulletItem>
          {t("info.deleteAccountStep2")}
        </BulletItem>
        <BulletItem>{t("info.deleteAccountStep3")}</BulletItem>
        <BulletItem>{t("info.deleteAccountStep4")}</BulletItem>

        {/* ── Guest Users ─────────────────────────────────── */}
        <SectionHeading>{t("info.guestUsers")}</SectionHeading>
        <Paragraph>
          {t("info.guestUsersDescription", { appName: t("common.appName") })}
        </Paragraph>
        <Paragraph>
          {t("info.guestUsersResetDescription")}
        </Paragraph>

        {/* ── Need Help? ──────────────────────────────────── */}
        <SectionHeading>{t("info.needHelp")}</SectionHeading>
        <Paragraph>
          {t("info.needHelpDescription")}
        </Paragraph>
        <Paragraph>
          <LinkText href="mailto:support@lifeintheuktestpractice.uk">
            support@lifeintheuktestpractice.uk
          </LinkText>
        </Paragraph>
        <Paragraph>
          {t("info.contactUsFormPrefix")}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() =>
              navigation.getParent<NativeStackNavigationProp<BottomTabParamList>>()?.navigate("Help")
            }
          >
            <Text className="text-sm leading-6 text-blue-600 underline dark:text-blue-400">
              {t("info.contactUs")}
            </Text>
          </TouchableOpacity>
          {t("info.contactUsFormSuffix")}
        </Paragraph>

        <View className="mt-4 mb-2" />
      </ScrollView>
    </AppScreen>
  );
}

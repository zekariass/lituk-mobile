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
        <SectionHeading>Registered Users</SectionHeading>
        <Paragraph>
          Registered users can delete their Life In The UK Test Practice account themselves
          from the Profile screen in the mobile app or from the Profile page on
          the website.
        </Paragraph>
        <Paragraph>To delete your registered account:</Paragraph>
        <BulletItem>
          Open the Life In The UK Test Practice mobile app or website.
        </BulletItem>
        <BulletItem>
          Go to the Profile screen or Profile page.
        </BulletItem>
        <BulletItem>Select the account deletion option.</BulletItem>
        <BulletItem>
          Confirm that you want to delete your account.
        </BulletItem>

        {/* ── Guest Users ─────────────────────────────────── */}
        <SectionHeading>Guest Users</SectionHeading>
        <Paragraph>
          Guest users are available only in the Life In The UK Test Practice mobile app. There
          are no guest users on the Life In The UK Test Practice website.
        </Paragraph>
        <Paragraph>
          Guest users can reset their history data in the mobile app. When a
          guest user resets their history data, the existing guest history data
          is cleared and a new empty guest account is created automatically.
        </Paragraph>

        {/* ── Need Help? ──────────────────────────────────── */}
        <SectionHeading>Need Help?</SectionHeading>
        <Paragraph>
          If you encounter an error, or if you do not have access to the mobile
          app or website to delete your account, please contact us at:
        </Paragraph>
        <Paragraph>
          <LinkText href="mailto:support@lifeintheuktestpractice.uk">
            support@lifeintheuktestpractice.uk
          </LinkText>
        </Paragraph>
        <Paragraph>
          {"You can also reach us using our "}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() =>
              navigation.getParent<NativeStackNavigationProp<BottomTabParamList>>()?.navigate("Help")
            }
          >
            <Text className="text-sm leading-6 text-blue-600 underline dark:text-blue-400">
              Contact Us
            </Text>
          </TouchableOpacity>
          {" form."}
        </Paragraph>

        <View className="mt-4 mb-2" />
      </ScrollView>
    </AppScreen>
  );
}

import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useTranslation } from "react-i18next";
import { Share, Platform, useWindowDimensions } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { HomeStackNavigator } from "./HomeStackNavigator";
import type { HomeStackParamList } from "./HomeStackNavigator";
import type { NavigatorScreenParams } from "@react-navigation/native";
import { ProfileStackNavigator } from "./ProfileStackNavigator";
import { SettingsScreen } from "@/screens/settings";
import { ShareScreen } from "@/screens/share/ShareScreen";
import { HelpScreen } from "@/screens/help/HelpScreen";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";
import { useContentDirection } from "@/hooks/useContentDirection";
import { useAuthStore } from "@/store/auth";
import { brandColors } from "@/config";

const APP_NAME = "Life In The UK Test Practice";
const IOS_STORE_URL = "https://apps.apple.com/app/id6770119178";
const ANDROID_STORE_URL = "https://play.google.com/store/apps/details?id=uk.lifeintheuktestpractice.app";
const APP_STORE_URL = Platform.OS === "ios" ? IOS_STORE_URL : ANDROID_STORE_URL;

export type BottomTabParamList = {
  Home: NavigatorScreenParams<HomeStackParamList> | undefined;
  Profile: undefined;
  Settings: undefined;
  Share: undefined;
  Help: undefined;
};

const Tab = createBottomTabNavigator<BottomTabParamList>();

export function BottomTabNavigator() {
  const { t } = useTranslation();
  const { colors } = useResolvedTheme();
  const direction = useContentDirection();
  const { width: screenWidth } = useWindowDimensions();
  const tabFontSize = Math.round(13 * (screenWidth >= 768 ? 1.3 : 1));

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: brandColors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.tabBarBorder,
        },
        tabBarLabelStyle: {
          fontSize: tabFontSize,
          writingDirection: direction.writingDirection,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        options={{
          title: t("tabs.home"),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileStackNavigator}
        options={{
          title: t("tabs.profile"),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="account" size={size} color={color} />
          ),
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            const { isAuthenticated, userType } = useAuthStore.getState();
            if (!isAuthenticated) {
              e.preventDefault();
              navigation.navigate("Home", {
                screen: userType === "guest" ? "SignUpScreen" : "SignInScreen",
              });
            }
          },
        })}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: t("tabs.settings"),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="cog" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Share"
        component={ShareScreen}
        options={{
          title: t("tabs.share"),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="share-variant" size={size} color={color} />
          ),
        }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            const message = `${t("share.message", { appName: APP_NAME })}\n\n${APP_STORE_URL}`;
            Share.share(
              Platform.OS === "ios"
                ? { message: t("share.message", { appName: APP_NAME }), url: APP_STORE_URL }
                : { message },
              { dialogTitle: t("share.dialogTitle", { appName: APP_NAME }) },
            ).catch(() => {});
          },
        }}
      />
      <Tab.Screen
        name="Help"
        component={HelpScreen}
        options={{
          title: t("tabs.help"),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="help-circle-outline" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

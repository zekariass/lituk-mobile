import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import { HomeScreen } from "@/screens/home/HomeScreen";
import {
  InfoScreen,
  AccountDeletionScreen,
  AcknowledgementsScreen,
} from "@/screens/info";
import {
  SignInScreen,
  SignUpScreen,
  EmailSignUpScreen,
  AccountUpgradeScreen,
  EmailUpgradeScreen,
  ForgotPasswordScreen,
} from "@/screens/auth";
import {
  MissingLicenceCategoryScreen,
  CategoriesScreen,
  QuestionScreen,
  PracticeHistoryScreen,
  FlaggedQuestionsScreen,
} from "@/screens/question-bank";
import {
  MockTestStartScreen,
  MockTestScreen,
  MockTestResultsScreen,
  MockTestHistoryScreen,
} from "@/screens/mock-test";
import type { SubmitMockTestAnswersResponse } from "@/types/mock-test";
import {
  TrafficSignCategoriesScreen,
  TrafficSignDetailScreen,
} from "@/screens/traffic-signs";
import type { TrafficSignDetailParams } from "@/types/traffic-signs";
import { PaywallScreen } from "@/screens/pricing";
import { SettingsScreen } from "@/screens/settings";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";

export type CategoriesParams = {
  licenceCategoryId: number;
  parentId?: number | null;
  parentName?: string;
};

export type PracticeHistoryParams = {
  categoryId: number;
  licenceCategoryId: number;
};

export type MockTestScreenParams = {
  jurisdictionId: number;
  licenceCategoryId: number;
};

export type MockTestResultsParams = {
  testId: number;
  results?: SubmitMockTestAnswersResponse;
};

export type HomeStackParamList = {
  HomeMain: undefined;
  Categories: CategoriesParams;
  QuestionScreen: undefined;
  PracticeHistoryScreen: PracticeHistoryParams;
  MissingLicenceCategory: undefined;
  MockTestStartScreen: undefined;
  MockTestScreen: MockTestScreenParams;
  MockTestResultsScreen: MockTestResultsParams;
  MockTestHistoryScreen: undefined;
  TrafficSignCategoriesScreen: undefined;
  TrafficSignDetailScreen: TrafficSignDetailParams;
  FlaggedQuestionsScreen: undefined;
  PaywallScreen: { fromCategories?: CategoriesParams } | undefined;
  Settings: undefined;
  InfoScreen: undefined;
  AccountDeletion: undefined;
  Acknowledgements: undefined;
  SignInScreen: undefined;
  SignUpScreen: undefined;
  EmailSignUpScreen: undefined;
  AccountUpgradeScreen: undefined;
  EmailUpgradeScreen: undefined;
  ForgotPasswordScreen: undefined;
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStackNavigator() {
  const { t } = useTranslation();
  const { colors } = useResolvedTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen
        name="Categories"
        component={CategoriesScreen}
        options={{ headerShown: true, title: t("categories.title") }}
      />
      <Stack.Screen
        name="MissingLicenceCategory"
        component={MissingLicenceCategoryScreen}
        options={{ headerShown: true, title: t("home.questionBank") }}
      />
      <Stack.Screen
        name="MockTestStartScreen"
        component={MockTestStartScreen}
        options={{ headerShown: true, title: t("mockTest.start.title") }}
      />
      <Stack.Screen
        name="MockTestScreen"
        component={MockTestScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MockTestResultsScreen"
        component={MockTestResultsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MockTestHistoryScreen"
        component={MockTestHistoryScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TrafficSignCategoriesScreen"
        component={TrafficSignCategoriesScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TrafficSignDetailScreen"
        component={TrafficSignDetailScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="FlaggedQuestionsScreen"
        component={FlaggedQuestionsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PaywallScreen"
        component={PaywallScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="InfoScreen"
        component={InfoScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AccountDeletion"
        component={AccountDeletionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Acknowledgements"
        component={AcknowledgementsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="QuestionScreen"
        component={QuestionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PracticeHistoryScreen"
        component={PracticeHistoryScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SignInScreen"
        component={SignInScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SignUpScreen"
        component={SignUpScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="EmailSignUpScreen"
        component={EmailSignUpScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AccountUpgradeScreen"
        component={AccountUpgradeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="EmailUpgradeScreen"
        component={EmailUpgradeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ForgotPasswordScreen"
        component={ForgotPasswordScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

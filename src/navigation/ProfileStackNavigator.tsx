import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  ProfileScreen,
  ManageJurisdictionsScreen,
  ChangePasswordScreen,
} from "@/screens/profile";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";

export type ProfileStackParamList = {
  ProfileMain: undefined;
  ManageJurisdictions: undefined;
  ChangePassword: undefined;
};

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export function ProfileStackNavigator() {
  const { colors } = useResolvedTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="ProfileMain" component={ProfileScreen} />
      <Stack.Screen
        name="ManageJurisdictions"
        component={ManageJurisdictionsScreen}
      />
      <Stack.Screen
        name="ChangePassword"
        component={ChangePasswordScreen}
      />
    </Stack.Navigator>
  );
}

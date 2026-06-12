import { ScrollView, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
import { AppScreen, AppHeader } from "@/components/common";

export function AcknowledgementsScreen() {
  const { t } = useTranslation();
  const navigation =
    useNavigation<NativeStackNavigationProp<HomeStackParamList>>();

  return (
    <AppScreen>
      <AppHeader
        title={t("info.disclaimer")}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-3 mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950">
          <Text className="text-sm leading-6 text-amber-800 dark:text-amber-300">
            {t("info.disclaimerText", {
              bookTitle: "Life in the United Kingdom: A Guide for New Residents",
            })}
          </Text>
        </View>
      </ScrollView>
    </AppScreen>
  );
}

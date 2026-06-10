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
        title={t("info.acknowledgements")}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="mt-4 mb-2 text-sm leading-5 text-gray-600 dark:text-gray-400">
          {t("info.acknowledgementsIntro")}
        </Text>

        {/* Acknowledgement 1 */}
        <View className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950">
          <Text className="mb-1 text-sm font-semibold text-amber-900 dark:text-amber-200">
            Acknowledgement 1
          </Text>
          <Text className="text-sm leading-6 text-amber-800 dark:text-amber-300">
            The Driver and Vehicle Standards Agency (DVSA) has given permission
            for the reproduction of Crown copyright material. DVSA does not
            accept responsibility for the accuracy of the reproduction.
          </Text>
        </View>

        {/* Acknowledgement 2 */}
        <View className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950">
          <Text className="mb-1 text-sm font-semibold text-amber-900 dark:text-amber-200">
            Acknowledgement 2
          </Text>
          <Text className="text-sm leading-6 text-amber-800 dark:text-amber-300">
            This product includes the Driver and Vehicle Standards Agency (DVSA)
            revision question bank.
          </Text>
        </View>

        {/* Acknowledgement 3 */}
        <View className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950">
          <Text className="mb-1 text-sm font-semibold text-amber-900 dark:text-amber-200">
            Acknowledgement 3
          </Text>
          <Text className="text-sm leading-6 text-amber-800 dark:text-amber-300">
            Contains public sector information licensed under the Open
            Government Licence v3.0.
          </Text>
        </View>
      </ScrollView>
    </AppScreen>
  );
}

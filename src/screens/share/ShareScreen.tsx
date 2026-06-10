import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import { AppScreen } from "@/components/common";

export function ShareScreen() {
  const { t } = useTranslation();

  return (
    <AppScreen>
      <View className="flex-1 items-center justify-center">
        <Text className="text-lg font-semibold text-gray-900 dark:text-white">
          {t("tabs.share")}
        </Text>
      </View>
    </AppScreen>
  );
}

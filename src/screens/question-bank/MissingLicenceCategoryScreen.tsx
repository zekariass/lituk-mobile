import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AppScreen } from "@/components/common";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";

export function MissingLicenceCategoryScreen() {
  const { t } = useTranslation();
  const { colors } = useResolvedTheme();

  return (
    <AppScreen>
      <View className="flex-1 items-center justify-center p-6">
        <MaterialCommunityIcons
          name="book-open-page-variant"
          size={56}
          color={colors.textTertiary}
        />
        <Text className="mt-4 text-center text-xl font-bold text-gray-900 dark:text-white">
          {t("categories.missingLicenceCategoryTitle")}
        </Text>
        <Text className="mt-2 text-center text-base text-gray-500 dark:text-gray-400">
          {t("categories.missingLicenceCategoryMessage")}
        </Text>
      </View>
    </AppScreen>
  );
}

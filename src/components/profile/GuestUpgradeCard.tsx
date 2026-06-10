import { View, Text, TouchableOpacity } from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { brandColors } from "@/config";

interface GuestUpgradeCardProps {
  onUpgrade: () => void;
}

export function GuestUpgradeCard({ onUpgrade }: GuestUpgradeCardProps) {
  const { t } = useTranslation();

  return (
    <View className="mx-5 mt-4 rounded-2xl border border-amber-200 bg-yellow-100 p-5 dark:border-yellow-800 dark:bg-yellow-700/20">
      <View className="flex-row items-center">
        <View
          className="h-10 w-10 items-center justify-center rounded-full"
          style={{ backgroundColor: brandColors.primary + "20" }}
        >
          <MaterialCommunityIcons
            name="account-arrow-up"
            size={22}
            color={brandColors.primary}
          />
        </View>

        <View className="ml-3 flex-1">
          <Text className="text-base font-bold text-gray-900 dark:text-white">
            {t("auth.upgrade.cardTitle")}
          </Text>
          <Text className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            {t("auth.upgrade.cardSubtitle")}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        onPress={onUpgrade}
        activeOpacity={0.8}
        className="mt-4 items-center rounded-xl py-3"
        style={{ backgroundColor: brandColors.primary }}
      >
        <Text className="text-sm font-bold text-white">
          {t("auth.upgrade.upgradeButton")}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

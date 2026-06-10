import { View, Text, TouchableOpacity } from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { brandColors } from "@/config";

interface PreferencesCardProps {
  onOpenSettings: () => void;
}

export function PreferencesCard({ onOpenSettings }: PreferencesCardProps) {
  const { t } = useTranslation();

  return (
    <View className="mx-5 mt-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <MaterialCommunityIcons
            name="cog-outline"
            size={20}
            color={brandColors.primary}
          />
          <Text className="ml-2 text-base font-bold text-gray-900 dark:text-white">
            {t("profile.preferences.title")}
          </Text>
        </View>
        <TouchableOpacity
          onPress={onOpenSettings}
          className="rounded-lg border border-emerald-600 px-3 py-1.5"
          activeOpacity={0.7}
        >
          <View className="flex-row items-center">
            <MaterialCommunityIcons
              name="cog"
              size={14}
              color={brandColors.primary}
            />
            <Text className="ml-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {t("profile.preferences.settings")}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

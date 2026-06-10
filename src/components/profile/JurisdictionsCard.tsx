import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { brandColors } from "@/config";
import type { UserJurisdiction } from "@/types/profile";

interface JurisdictionsCardProps {
  jurisdictions: UserJurisdiction[];
  isLoading: boolean;
  onManage: () => void;
}

export function JurisdictionsCard({
  jurisdictions,
  isLoading,
  onManage,
}: JurisdictionsCardProps) {
  const { t } = useTranslation();

  return (
    <View className="mx-5 mt-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
      {/* Header */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <MaterialCommunityIcons
            name="map-marker-outline"
            size={20}
            color={brandColors.primary}
          />
          <Text className="ml-2 text-base font-bold text-gray-900 dark:text-white">
            {t("profile.jurisdictions.title")}
          </Text>
        </View>
        {jurisdictions.length > 0 && (
          <View className="rounded-full bg-gray-100 px-2.5 py-0.5 dark:bg-slate-700">
            <Text className="text-xs font-medium text-gray-600 dark:text-gray-300">
              {t("profile.jurisdictions.added", {
                count: jurisdictions.length,
              })}
            </Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View className="mt-3">
        {isLoading ? (
          <View className="items-center py-6">
            <ActivityIndicator color={brandColors.primary} />
          </View>
        ) : jurisdictions.length === 0 ? (
          <View className="items-center py-6">
            <MaterialCommunityIcons
              name="map-marker-outline"
              size={32}
              color="#94A3B8"
            />
            <Text className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {t("profile.jurisdictions.empty")}
            </Text>
          </View>
        ) : (
          jurisdictions.map((uj) => (
            <View
              key={uj.id}
              className="mt-2 flex-row items-center rounded-xl bg-gray-50 px-3 py-2.5 dark:bg-slate-700/50"
            >
              <MaterialCommunityIcons
                name="map-marker"
                size={18}
                color={uj.isActive ? brandColors.primary : "#94A3B8"}
              />
              <View className="ml-2 flex-1">
                <Text className="text-sm font-semibold text-gray-900 dark:text-white">
                  {uj.jurisdictionName}
                </Text>
                <Text className="text-xs text-gray-500 dark:text-gray-400">
                  {uj.countryName}
                </Text>
              </View>
              {uj.isActive && (
                <View className="flex-row items-center rounded-full bg-amber-100 px-2.5 py-0.5 dark:bg-amber-900/30">
                  <MaterialCommunityIcons
                    name="check-circle"
                    size={12}
                    color="#F59E0B"
                  />
                  <Text className="ml-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                    {t("profile.jurisdictions.primary")}
                  </Text>
                </View>
              )}
            </View>
          ))
        )}
      </View>

      {/* Manage button */}
      <TouchableOpacity
        onPress={onManage}
        className="mt-4 flex-row items-center justify-center rounded-xl border border-dashed border-emerald-500 px-4 py-3"
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons
          name="plus"
          size={16}
          color={brandColors.primary}
        />
        <Text className="ml-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
          {t("profile.jurisdictions.manage")}
        </Text>
        <MaterialCommunityIcons
          name="chevron-right"
          size={18}
          color={brandColors.primary}
          style={{ marginLeft: 4 }}
        />
      </TouchableOpacity>
    </View>
  );
}

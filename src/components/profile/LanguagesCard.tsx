import { View, Text, TouchableOpacity, Image, Alert } from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { brandColors } from "@/config";
import { getAssetUrl } from "@/utils/asset-url";
import type { UserLanguageInfo } from "@/types/profile";

interface LanguagesCardProps {
  languages: UserLanguageInfo[];
  isLoading: boolean;
  hasActiveJurisdiction: boolean;
  onAddLanguage: () => void;
  onDeleteLanguage: (id: number) => void;
}

export function LanguagesCard({
  languages,
  isLoading,
  hasActiveJurisdiction,
  onAddLanguage,
  onDeleteLanguage,
}: LanguagesCardProps) {
  const { t } = useTranslation();

  const handleDelete = (id: number, name: string) => {
    Alert.alert(
      t("profile.languages.delete"),
      t("profile.languages.confirmDelete", { name }),
      [
        { text: t("profile.languages.cancel"), style: "cancel" },
        {
          text: t("profile.languages.delete"),
          style: "destructive",
          onPress: () => onDeleteLanguage(id),
        },
      ],
    );
  };

  return (
    <View className="mx-5 mt-4 rounded-2xl border border-gray-200 bg-slate-100 p-5 dark:border-slate-700 dark:bg-slate-800">
      {/* Header */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <MaterialCommunityIcons
            name="translate"
            size={20}
            color={brandColors.primary}
          />
          <Text className="ml-2 text-base font-bold text-gray-900 dark:text-white">
            {t("profile.languages.title")}
          </Text>
        </View>
        <TouchableOpacity
          onPress={onAddLanguage}
          disabled={!hasActiveJurisdiction}
          className={`flex-row items-center rounded-lg px-3 py-1.5 ${
            hasActiveJurisdiction
              ? "bg-emerald-600"
              : "bg-gray-300 dark:bg-slate-600"
          }`}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons name="plus" size={14} color="#FFFFFF" />
          <Text className="ml-1 text-xs font-semibold text-white">
            {t("profile.languages.add")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View className="mt-3">
        {languages.length > 0 ? (
          languages.map((langInfo) => {
            const flagUri = getAssetUrl(langInfo.language.flagUrl);
            return (
              <View
                key={langInfo.id}
                className="mt-2 flex-row items-center rounded-xl bg-gray-200 px-3 py-2.5 dark:bg-slate-700/50"
              >
                {flagUri ? (
                  <Image
                    source={{ uri: flagUri }}
                    className="h-6 w-8 rounded"
                    resizeMode="cover"
                  />
                ) : (
                  <View className="h-6 w-8 items-center justify-center rounded bg-gray-200 dark:bg-slate-600">
                    <Text className="text-xs">🌐</Text>
                  </View>
                )}
                <View className="ml-3 flex-1">
                  <Text className="text-sm font-medium text-gray-900 dark:text-white">
                    {langInfo.language.displayName}
                  </Text>
                  <View className="mt-0.5 flex-row items-center">
                    <View className="rounded bg-gray-200 px-1.5 py-0.5 dark:bg-slate-600">
                      <Text className="text-[10px] font-medium uppercase text-gray-600 dark:text-gray-300">
                        {langInfo.language.code}
                      </Text>
                    </View>
                    {langInfo.language.name !==
                      langInfo.language.displayName && (
                      <Text className="ml-2 text-xs text-gray-400 dark:text-gray-500">
                        {langInfo.language.name}
                      </Text>
                    )}
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() =>
                    handleDelete(langInfo.id, langInfo.language.displayName)
                  }
                  disabled={isLoading}
                  className="ml-2 p-1.5"
                  hitSlop={8}
                  activeOpacity={0.7}
                >
                  <MaterialCommunityIcons
                    name="delete-outline"
                    size={20}
                    color="#EF4444"
                  />
                </TouchableOpacity>
              </View>
            );
          })
        ) : (
          <View className="items-center py-6">
            <MaterialCommunityIcons
              name="translate"
              size={32}
              color="#94A3B8"
            />
            <Text className="mt-2 text-sm font-medium text-gray-500 dark:text-gray-400">
              {t("profile.languages.emptyTitle")}
            </Text>
            <Text className="mt-1 text-xs text-gray-400 dark:text-gray-500">
              {t("profile.languages.emptyDescription")}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

import {
  View,
  Text,
  TouchableOpacity,
  Modal as RNModal,
  Pressable,
  ScrollView,
  Image,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { brandColors } from "@/config";
import { getAssetUrl } from "@/utils/asset-url";
import type { JurisdictionLanguage } from "@/types/profile";

interface AddLanguageModalProps {
  visible: boolean;
  availableLanguages: JurisdictionLanguage[];
  selectedIds: number[];
  isAdding: boolean;
  isLoadingLanguages?: boolean;
  onToggle: (id: number) => void;
  onAdd: () => void;
  onClose: () => void;
}

export function AddLanguageModal({
  visible,
  availableLanguages,
  selectedIds,
  isAdding,
  isLoadingLanguages = false,
  onToggle,
  onAdd,
  onClose,
}: AddLanguageModalProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const selectedCount = selectedIds.length;

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/50">
        <View className="max-h-[80%] rounded-t-3xl bg-white dark:bg-slate-800">
          {/* Header */}
          <View className="flex-row items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-slate-700">
            <View>
              <Text className="text-lg font-bold text-gray-900 dark:text-white">
                {t("profile.languages.addDialogTitle")}
              </Text>
              {selectedCount > 0 && (
                <Text className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  {selectedCount} {t("profile.languages.selected")}
                </Text>
              )}
            </View>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={8}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons
                name="close"
                size={24}
                color="#94A3B8"
              />
            </TouchableOpacity>
          </View>

          {/* Body */}
          <ScrollView
            className="px-5 py-3"
            showsVerticalScrollIndicator={false}
          >
            {isLoadingLanguages ? (
              <View className="items-center py-8">
                <ActivityIndicator size="large" color={brandColors.primary} />
              </View>
            ) : availableLanguages.length > 0 ? (
              availableLanguages.map((lang) => {
                const isSelected = selectedIds.includes(lang.id);
                const flagUri = getAssetUrl(lang.flagUrl);
                return (
                  <Pressable
                    key={lang.id}
                    onPress={() => onToggle(lang.id)}
                    className={`mb-2.5 flex-row items-center rounded-xl border px-4 py-3 ${
                      isSelected
                        ? "border-emerald-500 bg-emerald-50 dark:border-emerald-600 dark:bg-emerald-900/20"
                        : "border-gray-200 bg-gray-50 dark:border-slate-600 dark:bg-slate-700/50"
                    }`}
                  >
                    {flagUri ? (
                      <Image
                        source={{ uri: flagUri }}
                        className="h-7 w-9 rounded"
                        resizeMode="cover"
                      />
                    ) : (
                      <View className="h-7 w-9 items-center justify-center rounded bg-gray-200 dark:bg-slate-600">
                        <Text className="text-xs">🌐</Text>
                      </View>
                    )}
                    <View className="ml-3 flex-1">
                      <Text className="text-sm font-medium text-gray-900 dark:text-white">
                        {lang.displayName}
                      </Text>
                      <View className="mt-0.5 flex-row items-center">
                        <View className="rounded bg-gray-200 px-1.5 py-0.5 dark:bg-slate-600">
                          <Text className="text-[10px] font-medium uppercase text-gray-600 dark:text-gray-300">
                            {lang.code}
                          </Text>
                        </View>
                        {lang.name !== lang.displayName && (
                          <Text className="ml-2 text-xs text-gray-400 dark:text-gray-500">
                            {lang.name}
                          </Text>
                        )}
                      </View>
                    </View>
                    {/* Checkbox */}
                    <View
                      className={`h-6 w-6 items-center justify-center rounded-full border-2 ${
                        isSelected
                          ? "border-emerald-500 bg-emerald-500"
                          : "border-gray-300 dark:border-slate-500"
                      }`}
                    >
                      {isSelected && (
                        <MaterialCommunityIcons
                          name="check"
                          size={14}
                          color="#FFFFFF"
                        />
                      )}
                    </View>
                  </Pressable>
                );
              })
            ) : (
              <View className="items-center py-8">
                <MaterialCommunityIcons
                  name="translate"
                  size={40}
                  color="#94A3B8"
                />
                <Text className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                  {t("profile.languages.allAdded")}
                </Text>
              </View>
            )}
          </ScrollView>

          {/* Footer */}
          <View
            className="flex-row gap-3 border-t border-gray-200 px-5 py-4 dark:border-slate-700"
            style={{ paddingBottom: Math.max(insets.bottom, 16) }}
          >
            <TouchableOpacity
              onPress={onClose}
              className="flex-1 items-center rounded-xl border border-gray-300 py-3 dark:border-slate-600"
              activeOpacity={0.7}
            >
              <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                {t("profile.languages.cancel")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onAdd}
              disabled={selectedCount === 0 || isAdding}
              className={`flex-1 flex-row items-center justify-center rounded-xl py-3 ${
                selectedCount === 0 || isAdding
                  ? "bg-gray-300 dark:bg-slate-600"
                  : "bg-emerald-600"
              }`}
              activeOpacity={0.8}
            >
              {isAdding ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text className="text-sm font-semibold text-white">
                  {t("profile.languages.addSelected", {
                    count: selectedCount,
                  })}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </RNModal>
  );
}

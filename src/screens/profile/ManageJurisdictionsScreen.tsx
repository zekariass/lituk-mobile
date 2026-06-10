import { useEffect, useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal as RNModal,
  Pressable,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AppScreen } from "@/components/common";
import { useAuthStore } from "@/store/auth";
import { useUserStore } from "@/store/user";
import { useComplianceStore } from "@/store/compliance";
import { useProfileData } from "@/hooks/useProfileData";
import { brandColors } from "@/config";
import type { ProfileStackParamList } from "@/navigation/ProfileStackNavigator";

type Nav = NativeStackNavigationProp<ProfileStackParamList>;

export function ManageJurisdictionsScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<Nav>();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { refreshUser } = useProfileData();

  const {
    jurisdictions,
    fetchJurisdictions,
    addJurisdiction,
    activateJurisdiction,
    removeJurisdiction,
    isLoading: userLoading,
  } = useUserStore();

  const {
    countries,
    jurisdictions: availableJurisdictions,
    selectedCountry,
    fetchCountries,
    fetchJurisdictions: fetchAvailableJurisdictions,
    selectCountry,
    isLoading: complianceLoading,
  } = useComplianceStore();

  // Local state
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedJurisdictionId, setSelectedJurisdictionId] = useState<
    number | null
  >(null);

  // Auth guard
  useEffect(() => {
    if (!isAuthenticated) {
      navigation.goBack();
    }
  }, [isAuthenticated, navigation]);

  // Load jurisdictions on mount
  useEffect(() => {
    fetchJurisdictions();
  }, [fetchJurisdictions]);

  // Filter available jurisdictions (exclude already added)
  const filteredAvailable = useMemo(
    () =>
      availableJurisdictions.filter(
        (j) => !jurisdictions.find((uj) => uj.jurisdictionId === j.id),
      ),
    [availableJurisdictions, jurisdictions],
  );

  // Handlers
  const handleAddClick = useCallback(async () => {
    await fetchCountries();
    setShowAddDialog(true);
  }, [fetchCountries]);

  const handleCountrySelect = useCallback(
    async (countryId: number) => {
      const country = countries.find((c) => c.id === countryId) ?? null;
      selectCountry(country);
      if (country) {
        await fetchAvailableJurisdictions(countryId);
      }
    },
    [countries, selectCountry, fetchAvailableJurisdictions],
  );

  const handleAddJurisdiction = useCallback(async () => {
    if (!selectedJurisdictionId) return;
    try {
      await addJurisdiction(selectedJurisdictionId);
      await refreshUser();
      closeDialog();
    } catch {
      Alert.alert(
        t("profile.common.error"),
        t("profile.manageJurisdictions.addError"),
      );
    }
  }, [selectedJurisdictionId, addJurisdiction, refreshUser, t]);

  const handleActivate = useCallback(
    async (id: number) => {
      try {
        await activateJurisdiction(id);
        await refreshUser();
      } catch {
        Alert.alert(
          t("profile.common.error"),
          t("profile.manageJurisdictions.activateError"),
        );
      }
    },
    [activateJurisdiction, refreshUser, t],
  );

  const handleRemove = useCallback(
    (id: number) => {
      Alert.alert(
        t("profile.manageJurisdictions.confirmRemoveTitle"),
        t("profile.manageJurisdictions.confirmRemoveBody"),
        [
          { text: t("profile.languages.cancel"), style: "cancel" },
          {
            text: t("profile.manageJurisdictions.remove"),
            style: "destructive",
            onPress: async () => {
              try {
                await removeJurisdiction(id);
                await refreshUser();
              } catch {
                Alert.alert(
                  t("profile.common.error"),
                  t("profile.manageJurisdictions.removeError"),
                );
              }
            },
          },
        ],
      );
    },
    [removeJurisdiction, refreshUser, t],
  );

  const closeDialog = useCallback(() => {
    setShowAddDialog(false);
    setSelectedJurisdictionId(null);
    selectCountry(null);
  }, [selectCountry]);

  if (!isAuthenticated) return null;

  return (
    <AppScreen>
      {/* Header */}
      <View className="px-5 pb-2 pt-3">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="mb-2 flex-row items-center"
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name="chevron-left"
            size={20}
            color={brandColors.primary}
          />
          <Text className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
            {t("profile.manageJurisdictions.backToProfile")}
          </Text>
        </TouchableOpacity>

        <Text className="text-2xl font-bold text-gray-900 dark:text-white">
          {t("profile.manageJurisdictions.title")}
        </Text>
        <Text className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {t("profile.manageJurisdictions.subtitle")}
        </Text>
        {jurisdictions.length > 0 && (
          <View className="mt-2 self-start rounded-full bg-gray-100 px-3 py-1 dark:bg-slate-700">
            <Text className="text-xs font-medium text-gray-600 dark:text-gray-300">
              {t("profile.jurisdictions.added", {
                count: jurisdictions.length,
              })}
            </Text>
          </View>
        )}
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Loading */}
        {userLoading && jurisdictions.length === 0 ? (
          <View className="items-center py-10">
            <ActivityIndicator color={brandColors.primary} />
            <Text className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {t("profile.common.loading")}
            </Text>
          </View>
        ) : (
          <View className="mt-4 rounded-2xl border border-gray-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
            {jurisdictions.length === 0 ? (
              <View className="items-center py-8">
                <MaterialCommunityIcons
                  name="map-marker-outline"
                  size={40}
                  color="#94A3B8"
                />
                <Text className="mt-3 text-sm font-medium text-gray-500 dark:text-gray-400">
                  {t("profile.jurisdictions.empty")}
                </Text>
                <Text className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                  {t("profile.manageJurisdictions.addHint")}
                </Text>
              </View>
            ) : (
              jurisdictions.map((uj) => (
                <View
                  key={uj.id}
                  className="mb-3 flex-row items-center rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 dark:border-slate-600 dark:bg-slate-700/50"
                >
                  <MaterialCommunityIcons
                    name="map-marker"
                    size={20}
                    color={uj.isActive ? brandColors.primary : "#94A3B8"}
                  />
                  <View className="ml-3 flex-1">
                    <Text className="text-sm font-semibold text-gray-900 dark:text-white">
                      {uj.jurisdictionName}
                    </Text>
                    <Text className="text-xs text-gray-500 dark:text-gray-400">
                      {uj.countryName}
                    </Text>
                  </View>
                  {uj.isActive ? (
                    <View className="flex-row items-center rounded-full bg-emerald-100 px-3 py-1 dark:bg-emerald-900/30">
                      <MaterialCommunityIcons
                        name="check-circle"
                        size={14}
                        color="#10B981"
                      />
                      <Text className="ml-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        {t("profile.manageJurisdictions.active")}
                      </Text>
                    </View>
                  ) : (
                    <View className="flex-row items-center gap-2">
                      <TouchableOpacity
                        onPress={() => handleActivate(uj.id)}
                        className="rounded-lg border border-emerald-500 px-3 py-1.5"
                        activeOpacity={0.7}
                      >
                        <Text className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          {t("profile.manageJurisdictions.activate")}
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleRemove(uj.id)}
                        className="p-1.5"
                        hitSlop={8}
                        activeOpacity={0.7}
                      >
                        <MaterialCommunityIcons
                          name="trash-can-outline"
                          size={20}
                          color="#EF4444"
                        />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ))
            )}
          </View>
        )}

        {/* Add Jurisdiction button */}
        <TouchableOpacity
          onPress={handleAddClick}
          className="mt-4 flex-row items-center justify-center rounded-xl border border-dashed border-emerald-500 px-4 py-3.5"
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name="plus"
            size={18}
            color={brandColors.primary}
          />
          <Text className="ml-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
            {t("profile.manageJurisdictions.add")}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Add Jurisdiction Dialog */}
      <RNModal
        visible={showAddDialog}
        transparent
        animationType="slide"
        onRequestClose={closeDialog}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="max-h-[85%] rounded-t-3xl bg-white dark:bg-slate-800">
            {/* Accent line */}
            <View
              className="h-1 rounded-t-3xl"
              style={{ backgroundColor: brandColors.primary }}
            />

            {/* Header */}
            <View className="flex-row items-center justify-between px-5 py-4">
              <View className="flex-1">
                {selectedCountry && (
                  <TouchableOpacity
                    onPress={() => selectCountry(null)}
                    className="mb-1 flex-row items-center"
                    activeOpacity={0.7}
                  >
                    <MaterialCommunityIcons
                      name="chevron-left"
                      size={18}
                      color={brandColors.primary}
                    />
                    <Text className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      {t("profile.manageJurisdictions.backToCountries")}
                    </Text>
                  </TouchableOpacity>
                )}
                <Text className="text-lg font-bold text-gray-900 dark:text-white">
                  {selectedCountry
                    ? t("profile.manageJurisdictions.selectJurisdiction")
                    : t("profile.manageJurisdictions.selectCountry")}
                </Text>
              </View>
              <TouchableOpacity
                onPress={closeDialog}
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
              className="px-5 pb-4"
              showsVerticalScrollIndicator={false}
            >
              {complianceLoading ? (
                <View className="items-center py-8">
                  <ActivityIndicator color={brandColors.primary} />
                </View>
              ) : !selectedCountry ? (
                // Step 1: Country list
                countries.map((country) => (
                  <Pressable
                    key={country.id}
                    onPress={() => handleCountrySelect(country.id)}
                    className="mb-2 flex-row items-center rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-slate-600 dark:bg-slate-700/50"
                  >
                    <Text className="text-xl">{country.flagEmoji}</Text>
                    <Text className="ml-3 flex-1 text-sm font-medium text-gray-900 dark:text-white">
                      {country.name}
                    </Text>
                    <MaterialCommunityIcons
                      name="chevron-right"
                      size={20}
                      color="#94A3B8"
                    />
                  </Pressable>
                ))
              ) : (
                // Step 2: Jurisdiction list
                <>
                  {filteredAvailable.length === 0 ? (
                    <View className="items-center py-8">
                      <MaterialCommunityIcons
                        name="check-circle-outline"
                        size={40}
                        color="#94A3B8"
                      />
                      <Text className="mt-3 text-center text-sm text-gray-500 dark:text-gray-400">
                        {t("profile.manageJurisdictions.allAdded", {
                          country: selectedCountry.name,
                        })}
                      </Text>
                    </View>
                  ) : (
                    filteredAvailable.map((j) => {
                      const isSelected = selectedJurisdictionId === j.id;
                      return (
                        <Pressable
                          key={j.id}
                          onPress={() =>
                            setSelectedJurisdictionId(isSelected ? null : j.id)
                          }
                          className={`mb-2 flex-row items-center rounded-xl border px-4 py-3 ${
                            isSelected
                              ? "border-emerald-500 bg-emerald-50 dark:border-emerald-600 dark:bg-emerald-900/20"
                              : "border-gray-200 bg-gray-50 dark:border-slate-600 dark:bg-slate-700/50"
                          }`}
                        >
                          <Text className="flex-1 text-sm font-medium text-gray-900 dark:text-white">
                            {j.name}
                          </Text>
                          <View
                            className={`h-5 w-5 items-center justify-center rounded-full border-2 ${
                              isSelected
                                ? "border-emerald-500 bg-emerald-500"
                                : "border-gray-300 dark:border-slate-500"
                            }`}
                          >
                            {isSelected && (
                              <View className="h-2 w-2 rounded-full bg-white" />
                            )}
                          </View>
                        </Pressable>
                      );
                    })
                  )}
                </>
              )}
            </ScrollView>

            {/* Footer */}
            <View className="flex-row gap-3 border-t border-gray-200 px-5 py-4 dark:border-slate-700">
              <TouchableOpacity
                onPress={closeDialog}
                className="flex-1 items-center rounded-xl border border-red-300 py-3 dark:border-red-800"
                activeOpacity={0.7}
              >
                <Text className="text-sm font-semibold text-red-500">
                  {t("profile.languages.cancel")}
                </Text>
              </TouchableOpacity>
              {selectedCountry && (
                <TouchableOpacity
                  onPress={handleAddJurisdiction}
                  disabled={!selectedJurisdictionId || userLoading}
                  className={`flex-1 items-center rounded-xl border border-dashed py-3 ${
                    selectedJurisdictionId
                      ? "border-emerald-500"
                      : "border-gray-300 dark:border-slate-600"
                  }`}
                  activeOpacity={0.8}
                >
                  {userLoading ? (
                    <ActivityIndicator
                      size="small"
                      color={brandColors.primary}
                    />
                  ) : (
                    <Text
                      className={`text-sm font-semibold ${
                        selectedJurisdictionId
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-gray-400 dark:text-gray-500"
                      }`}
                    >
                      {t("profile.manageJurisdictions.add")}
                    </Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </RNModal>
    </AppScreen>
  );
}

import { View, Text, FlatList, TouchableOpacity, Image, Dimensions } from "react-native";
import { useTranslation } from "react-i18next";
import { useJurisdictionStore } from "@/store/jurisdiction";
import { AppScreen, EmptyState } from "@/components/common";
import type { JurisdictionResponse } from "@/types";

const LOGO = require("../../../icon-1024.png");
const LOGO_SIZE = Dimensions.get("window").width * 0.2;

interface JurisdictionSelectionScreenProps {
  jurisdictions: JurisdictionResponse[];
}

/**
 * Jurisdiction selection screen — shown when no stored jurisdiction.
 * Receives pre-fetched data from the navigation flow (no internal query).
 */
export function JurisdictionSelectionScreen({
  jurisdictions,
}: JurisdictionSelectionScreenProps) {
  const { t } = useTranslation();
  const setJurisdiction = useJurisdictionStore(
    (state) => state.setJurisdiction,
  );

  const handleSelect = (jurisdiction: JurisdictionResponse) => {
    setJurisdiction({
      id: jurisdiction.id,
      code: jurisdiction.code,
      name: jurisdiction.name,
      countryCode: jurisdiction.country.code,
    });
  };

  if (jurisdictions.length === 0) {
    return (
      <AppScreen>
        <EmptyState icon="🌍" message={t("jurisdiction.empty")} />
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      {/* Logo + App Name */}
      <View className="items-center pt-8">
        <Image
          source={LOGO}
          style={{ width: LOGO_SIZE, height: LOGO_SIZE }}
          resizeMode="contain"
        />
        <Text className="mt-3 text-xl font-bold text-gray-900 dark:text-white">
          {t("common.appName")}
        </Text>
      </View>

      {/* Heading */}
      <View className="px-5 pt-6">
        <Text className="text-2xl font-bold text-gray-900 dark:text-white">
          {t("jurisdiction.title")}
        </Text>
        <Text className="mt-1 text-base text-gray-500 dark:text-gray-400">
          {t("jurisdiction.subtitle")}
        </Text>
      </View>

      {/* Jurisdiction List */}
      <FlatList
        data={jurisdictions}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <JurisdictionCard
            jurisdiction={item}
            onPress={() => handleSelect(item)}
          />
        )}
      />
    </AppScreen>
  );
}

// ── Card Component ─────────────────────────────────────────────────────

interface JurisdictionCardProps {
  jurisdiction: JurisdictionResponse;
  onPress: () => void;
}

function JurisdictionCard({ jurisdiction, onPress }: JurisdictionCardProps) {
  const flagUrl = jurisdiction.languages?.[0]?.flagUrl;

  return (
    <TouchableOpacity
      onPress={onPress}
      className="mb-3 flex-row items-center rounded-2xl bg-gray-100 px-4 py-4 dark:bg-slate-800"
      activeOpacity={0.7}
    >
      {/* Flag */}
      {flagUrl ? (
        <Image
          source={{ uri: flagUrl }}
          className="h-12 w-12 rounded-full"
          resizeMode="cover"
        />
      ) : (
        <View className="h-12 w-12 items-center justify-center rounded-full bg-gray-200 dark:bg-slate-700">
          <Text className="text-xl">🌍</Text>
        </View>
      )}

      {/* Name */}
      <Text className="ml-4 flex-1 text-lg font-semibold text-gray-900 dark:text-white">
        - {jurisdiction.name}
      </Text>

      {/* Chevron */}
      <Text className="text-xl text-gray-400 dark:text-gray-500">›</Text>
    </TouchableOpacity>
  );
}

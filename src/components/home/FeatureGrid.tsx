import { View, Text, TouchableOpacity, useWindowDimensions } from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";

type FeatureKey =
  | "questionBank"
  | "mockTest"
  | "trafficSigns"
  | "flaggedQuestions"
  | "pricing"
  | "profile"
  | "settings"
  | "helpCenter"
  | "info";

interface FeatureGridProps {
  onFeaturePress: (feature: FeatureKey) => void;
  isAuthenticated?: boolean;
}

interface FeatureItem {
  key: FeatureKey;
  i18nKey: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  color: string;
  bgLight: string;
  bgDark: string;
  secured?: boolean;
}

const FEATURES: FeatureItem[] = [
  {
    key: "questionBank",
    i18nKey: "home.questionBank",
    icon: "help-circle-outline",
    color: "#16A34A",
    bgLight: "#16A34A",
    bgDark: "#15803D",
    secured: true,
  },
  {
    key: "mockTest",
    i18nKey: "home.mockTest",
    icon: "clipboard-check-outline",
    color: "#7C3AED",
    bgLight: "#7C3AED",
    bgDark: "#6D28D9",
    secured: true,
  },
  {
    key: "trafficSigns",
    i18nKey: "home.trafficSigns",
    icon: "alert-outline",
    color: "#DC2626",
    bgLight: "#DC2626",
    bgDark: "#B91C1C",
    secured: true,
  },
  {
    key: "flaggedQuestions",
    i18nKey: "home.flaggedQuestions",
    icon: "flag-outline",
    color: "#EA580C",
    bgLight: "#EA580C",
    bgDark: "#C2410C",
    secured: true,
  },
  {
    key: "pricing",
    i18nKey: "home.pricing",
    icon: "cash-multiple",
    color: "#CA8A04",
    bgLight: "#CA8A04",
    bgDark: "#A16207",
    secured: false,
  },
  {
    key: "profile",
    i18nKey: "home.profile",
    icon: "account-circle-outline",
    color: "#2563EB",
    bgLight: "#2563EB",
    bgDark: "#1D4ED8",
    secured: true,
  },
  {
    key: "settings",
    i18nKey: "home.settings",
    icon: "cog-outline",
    color: "#475569",
    bgLight: "#475569",
    bgDark: "#334155",
    secured: false,
  },
  {
    key: "helpCenter",
    i18nKey: "home.helpCenter",
    icon: "headphones",
    color: "#0D9488",
    bgLight: "#0D9488",
    bgDark: "#0F766E",
    secured: false,
  },
  {
    key: "info",
    i18nKey: "home.info",
    icon: "information-outline",
    color: "#DB2777",
    bgLight: "#DB2777",
    bgDark: "#BE185D",
    secured: false,
  },
];

const CARD_GAP = 12;
const HORIZONTAL_PADDING = 20;
const COLUMNS = 3;

export type { FeatureKey };

export function FeatureGrid({ onFeaturePress, isAuthenticated = true }: FeatureGridProps) {
  const { t } = useTranslation();
  const { isDark } = useResolvedTheme();
  const { width: screenWidth } = useWindowDimensions();

  const columnWidth = Math.floor(
    (screenWidth - HORIZONTAL_PADDING * 2 - CARD_GAP * (COLUMNS - 1)) / COLUMNS,
  );
  const squareSize = Math.floor(columnWidth * 0.65);
  const iconSize = Math.max(24, Math.min(Math.round(squareSize * 0.45), 60));
  const lockSize = Math.max(16, Math.round(squareSize * 0.18));
  const labelSize = Math.round(13 * (screenWidth >= 768 ? 1.3 : 1));

  return (
    <View className="flex-row flex-wrap" style={{ gap: CARD_GAP }}>
      {FEATURES.map((feature) => (
        <TouchableOpacity
          key={feature.key}
          onPress={() => onFeaturePress(feature.key)}
          className="items-center"
          style={{ width: columnWidth }}
          activeOpacity={0.7}
        >
          <View
            className="items-center justify-center rounded-2xl overflow-hidden"
            style={{
              width: squareSize,
              height: squareSize,
              backgroundColor: isDark ? feature.bgDark : feature.bgLight,
            }}
          >
            {feature.secured && !isAuthenticated && (
              <View
                style={{
                  position: "absolute",
                  top: 5,
                  right: 5,
                  backgroundColor: "#EF4444",
                  borderRadius: lockSize / 2,
                  width: lockSize,
                  height: lockSize,
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 1,
                }}
              >
                <MaterialCommunityIcons name="lock" size={Math.round(lockSize * 0.6)} color="#FFFFFF" />
              </View>
            )}
            <MaterialCommunityIcons
              name={feature.icon}
              size={iconSize}
              color="#FFFFFF"
            />
          </View>
          <Text
            className="mt-1.5 text-center font-medium text-gray-800 dark:text-gray-200"
            style={{ fontSize: labelSize, width: columnWidth }}
            numberOfLines={2}
          >
            {t(feature.i18nKey)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

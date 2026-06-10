import { View, Text, Image, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";
import { getAssetUrl } from "@/utils/asset-url";
import {
  getCategoryName,
  getCategoryDescription,
} from "@/utils/traffic-sign-utils";
import { brandColors } from "@/config";
import type { TrafficSignCategory } from "@/types/traffic-signs";

interface TrafficSignCategoryCardProps {
  category: TrafficSignCategory;
  selectedLanguage: string;
  isRTL: boolean;
  viewAllLabel: string;
  onPress: () => void;
}

export function TrafficSignCategoryCard({
  category,
  selectedLanguage,
  isRTL,
  viewAllLabel,
  onPress,
}: TrafficSignCategoryCardProps) {
  const { colors, isDark } = useResolvedTheme();
  const name = getCategoryName(category, selectedLanguage);
  const description = getCategoryDescription(category, selectedLanguage);
  const assetUrl = category.asset?.url ? getAssetUrl(category.asset.url) : null;
  const isImage =
    category.asset?.type === "image" ||
    category.asset?.contentType?.startsWith("image/");

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className="mb-3 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700"
      style={{ backgroundColor: isDark ? "#1E293B" : "#F8FAFC" }}
    >
      <View
        className="flex-row items-center p-3"
        style={{ flexDirection: isRTL ? "row-reverse" : "row" }}
      >
        {/* Category asset */}
        <View className="items-center justify-center" style={{ width: 80 }}>
          {assetUrl && isImage ? (
            <Image
              source={{ uri: assetUrl }}
              className="h-20 w-20 rounded-lg"
              resizeMode="cover"
            />
          ) : category.asset?.contentType?.startsWith("video/") ? (
            <View
              className="h-20 w-20 items-center justify-center rounded-lg"
              style={{ backgroundColor: isDark ? "#334155" : "#E2E8F0" }}
            >
              <MaterialCommunityIcons
                name="video-outline"
                size={32}
                color={colors.textTertiary}
              />
            </View>
          ) : (
            <View
              className="h-20 w-20 items-center justify-center rounded-lg"
              style={{ backgroundColor: isDark ? "#334155" : "#E2E8F0" }}
            >
              <MaterialCommunityIcons
                name="alert-outline"
                size={32}
                color={colors.textTertiary}
              />
            </View>
          )}
        </View>

        {/* Text block */}
        <View
          className="flex-1 px-3"
          style={{ alignItems: isRTL ? "flex-end" : "flex-start" }}
        >
          <Text
            className="text-base font-bold text-gray-900 dark:text-white"
            style={{
              textAlign: isRTL ? "right" : "left",
              writingDirection: isRTL ? "rtl" : "ltr",
            }}
            numberOfLines={2}
          >
            {name}
          </Text>
          {description ? (
            <Text
              className="mt-1 text-sm text-gray-500 dark:text-gray-400"
              style={{
                textAlign: isRTL ? "right" : "left",
                writingDirection: isRTL ? "rtl" : "ltr",
              }}
            >
              {description}
            </Text>
          ) : null}
          <Text
            className="mt-2 text-sm font-semibold"
            style={{ color: brandColors.primary }}
          >
            {viewAllLabel} →
          </Text>
        </View>

        {/* Chevron */}
        <MaterialCommunityIcons
          name={isRTL ? "chevron-left" : "chevron-right"}
          size={24}
          color={colors.textTertiary}
        />
      </View>
    </TouchableOpacity>
  );
}

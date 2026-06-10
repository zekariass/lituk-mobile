import { View, Text, TouchableOpacity, Image, Dimensions } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";
import { brandColors } from "@/config";
import { getAssetUrl } from "@/utils/asset-url";
import { sortTrafficSignAssets } from "@/utils/traffic-sign-utils";
import type {
  TrafficSignAsset,
  TrafficSignGalleryTab,
} from "@/types/traffic-signs";

interface GalleryTabsProps {
  additionalAssets: TrafficSignAsset[];
  realLifeAssets: TrafficSignAsset[];
  activeTab: TrafficSignGalleryTab;
  onTabChange: (tab: TrafficSignGalleryTab) => void;
  onImagePress: (asset: TrafficSignAsset) => void;
  additionalLabel: string;
  realLifeLabel: string;
  videoLabel: string;
}

const SCREEN_WIDTH = Dimensions.get("window").width;
const GALLERY_PADDING = 16;
const GALLERY_GAP = 8;
const GALLERY_ITEM_WIDTH =
  (SCREEN_WIDTH - GALLERY_PADDING * 2 - GALLERY_GAP) / 2;

export function GalleryTabs({
  additionalAssets,
  realLifeAssets,
  activeTab,
  onTabChange,
  onImagePress,
  additionalLabel,
  realLifeLabel,
  videoLabel,
}: GalleryTabsProps) {
  const { colors, isDark } = useResolvedTheme();

  const showAdditional = additionalAssets.length > 0;
  const showRealLife = realLifeAssets.length > 0;

  if (!showAdditional && !showRealLife) return null;

  const activeAssets =
    activeTab === "additional"
      ? sortTrafficSignAssets(additionalAssets)
      : sortTrafficSignAssets(realLifeAssets);

  return (
    <View className="mt-4">
      {/* Tabs */}
      <View className="mb-3 flex-row" style={{ gap: 8 }}>
        {showAdditional && (
          <TouchableOpacity
            onPress={() => onTabChange("additional")}
            className="flex-1 flex-row items-center justify-center rounded-lg py-2"
            style={{
              backgroundColor:
                activeTab === "additional"
                  ? isDark
                    ? "#0D3B2E"
                    : "#ECFDF5"
                  : isDark
                    ? "#1E293B"
                    : "#F1F5F9",
              borderWidth: activeTab === "additional" ? 1 : 0,
              borderColor:
                activeTab === "additional"
                  ? brandColors.primary
                  : "transparent",
            }}
            activeOpacity={0.7}
          >
            <Text
              className="text-sm font-semibold"
              style={{
                color:
                  activeTab === "additional"
                    ? brandColors.primary
                    : colors.textSecondary,
              }}
            >
              {additionalLabel}({additionalAssets.length})
            </Text>
          </TouchableOpacity>
        )}
        {showRealLife && (
          <TouchableOpacity
            onPress={() => onTabChange("reallife")}
            className="flex-1 flex-row items-center justify-center rounded-lg py-2"
            style={{
              backgroundColor:
                activeTab === "reallife"
                  ? isDark
                    ? "#0D3B2E"
                    : "#ECFDF5"
                  : isDark
                    ? "#1E293B"
                    : "#F1F5F9",
              borderWidth: activeTab === "reallife" ? 1 : 0,
              borderColor:
                activeTab === "reallife"
                  ? brandColors.primary
                  : "transparent",
            }}
            activeOpacity={0.7}
          >
            <Text
              className="text-sm font-semibold"
              style={{
                color:
                  activeTab === "reallife"
                    ? brandColors.primary
                    : colors.textSecondary,
              }}
            >
              {realLifeLabel}({realLifeAssets.length})
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Grid */}
      <View className="flex-row flex-wrap" style={{ gap: GALLERY_GAP }}>
        {activeAssets.map((asset, index) => {
          const isVideo = asset.contentType?.startsWith("video/");
          const url = getAssetUrl(asset.url);

          return (
            <TouchableOpacity
              key={`${asset.filename}-${index}`}
              onPress={() => !isVideo && onImagePress(asset)}
              activeOpacity={isVideo ? 1 : 0.8}
              className="overflow-hidden rounded-lg"
              style={{
                width: GALLERY_ITEM_WIDTH,
                height: GALLERY_ITEM_WIDTH * 0.7,
                backgroundColor: isDark ? "#334155" : "#E2E8F0",
              }}
            >
              {isVideo ? (
                <View className="flex-1 items-center justify-center">
                  <MaterialCommunityIcons
                    name="play-circle-outline"
                    size={40}
                    color={brandColors.primary}
                  />
                  <View
                    className="absolute right-1 top-1 rounded px-1.5 py-0.5"
                    style={{ backgroundColor: "rgba(0,0,0,0.7)" }}
                  >
                    <Text className="text-xs font-bold text-white">
                      {videoLabel}
                    </Text>
                  </View>
                  {asset.caption ? (
                    <Text
                      className="mt-1 text-xs text-gray-400"
                      numberOfLines={1}
                    >
                      {asset.caption}
                    </Text>
                  ) : null}
                </View>
              ) : (
                <>
                  <Image
                    source={{ uri: url }}
                    className="h-full w-full"
                    resizeMode="contain"
                  />
                  {/* Index badge */}
                  <View
                    className="absolute right-1 top-1 rounded px-1.5 py-0.5"
                    style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
                  >
                    <Text className="text-xs font-bold text-white">
                      {String(index + 1).padStart(2, "0")}
                    </Text>
                  </View>
                </>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

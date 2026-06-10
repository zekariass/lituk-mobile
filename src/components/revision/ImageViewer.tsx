import { useState } from "react";
import {
  View,
  Image,
  TouchableOpacity,
  Modal,
  Dimensions,
  Text,
} from "react-native";
import { useVideoPlayer, VideoView } from "expo-video";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getAssetUrl } from "@/utils/asset-url";
import type { QuestionAsset } from "@/types/revision";

interface ImageViewerProps {
  asset: QuestionAsset;
}

interface VideoViewerProps {
  asset: QuestionAsset;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } =
  Dimensions.get("window");

export function VideoViewer({ asset }: VideoViewerProps) {
  const uri = getAssetUrl(asset.url);

  const player = useVideoPlayer(uri || null, (p) => {
    p.loop = true;
    p.play();
  });

  if (!uri) return null;

  return (
    <View className="mb-3 overflow-hidden rounded-xl">
      <VideoView
        player={player}
        style={{ width: "100%", aspectRatio: 16 / 9 }}
        nativeControls
        contentFit="contain"
      />
      {asset.caption ? (
        <Text className="mt-1 px-2 pb-1 text-center text-xs text-gray-500 dark:text-gray-400">
          {asset.caption}
        </Text>
      ) : null}
    </View>
  );
}

export function ImageViewer({ asset }: ImageViewerProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [hasError, setHasError] = useState(false);
  const uri = getAssetUrl(asset.url);

  if (!uri || hasError) return null;

  return (
    <>
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        activeOpacity={0.9}
        className="relative mb-3 overflow-hidden rounded-xl"
      >
        <Image
          source={{ uri }}
          style={{ width: "100%", aspectRatio: 16 / 9 }}
          resizeMode="contain"
          onError={() => setHasError(true)}
        />
        <View
          style={{
            position: "absolute",
            bottom: 8,
            right: 8,
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "rgba(0,0,0,0.6)",
            borderRadius: 6,
            paddingHorizontal: 8,
            paddingVertical: 4,
          }}
        >
          <MaterialCommunityIcons
            name="arrow-expand"
            size={14}
            color="#FFFFFF"
          />
        </View>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(0,0,0,0.9)",
          }}
        >
          <TouchableOpacity
            onPress={() => setModalVisible(false)}
            style={{
              position: "absolute",
              top: 56,
              right: 16,
              zIndex: 10,
              borderRadius: 20,
              backgroundColor: "rgba(255,255,255,0.2)",
              padding: 8,
            }}
          >
            <MaterialCommunityIcons name="close" size={28} color="#FFFFFF" />
          </TouchableOpacity>
          <Image
            source={{ uri }}
            style={{
              width: SCREEN_WIDTH - 32,
              height: SCREEN_HEIGHT * 0.7,
            }}
            resizeMode="contain"
          />
          {asset.caption ? (
            <Text
              style={{
                marginTop: 12,
                paddingHorizontal: 24,
                textAlign: "center",
                fontSize: 15,
                color: "rgba(255,255,255,0.8)",
              }}
            >
              {asset.caption}
            </Text>
          ) : null}
        </View>
      </Modal>
    </>
  );
}

export function AssetRenderer({ assets }: { assets: QuestionAsset[] }) {
  if (!assets || assets.length === 0) return null;

  return (
    <>
      {assets.map((asset, idx) => {
        // Use contentType as primary identifier; fall back to type field
        const isVideo = asset.contentType
          ? asset.contentType.startsWith("video")
          : asset.type?.toLowerCase().includes("video") ?? false;
        if (isVideo) {
          return <VideoViewer key={`asset-v-${idx}`} asset={asset} />;
        }
        return <ImageViewer key={`asset-i-${idx}`} asset={asset} />;
      })}
    </>
  );
}

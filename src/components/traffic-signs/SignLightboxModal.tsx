import { useEffect } from "react";
import {
  Modal,
  View,
  Image,
  TouchableOpacity,
  BackHandler,
  StatusBar,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getAssetUrl } from "@/utils/asset-url";
import type { TrafficSignAsset } from "@/types/traffic-signs";

interface SignLightboxModalProps {
  asset: TrafficSignAsset | null;
  onClose: () => void;
}

export function SignLightboxModal({ asset, onClose }: SignLightboxModalProps) {
  useEffect(() => {
    if (!asset) return;
    const handler = BackHandler.addEventListener("hardwareBackPress", () => {
      onClose();
      return true;
    });
    return () => handler.remove();
  }, [asset, onClose]);

  if (!asset) return null;

  const url = getAssetUrl(asset.url);

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <StatusBar backgroundColor="rgba(0,0,0,0.95)" barStyle="light-content" />
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: "rgba(0,0,0,0.95)" }}
      >
        {/* Close button */}
        <TouchableOpacity
          onPress={onClose}
          className="absolute right-4 top-12 z-10 rounded-full p-2"
          style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons name="close" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Image */}
        <TouchableOpacity
          activeOpacity={1}
          onPress={onClose}
          className="flex-1 w-full items-center justify-center"
        >
          <Image
            source={{ uri: url }}
            className="h-4/5 w-full"
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

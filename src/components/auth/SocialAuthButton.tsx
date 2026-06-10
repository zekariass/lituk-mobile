import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

interface SocialAuthButtonProps {
  provider: "google" | "apple";
  label: string;
  onPress: () => void;
  isLoading?: boolean;
  disabled?: boolean;
}

const PROVIDER_CONFIG = {
  google: {
    icon: "google" as const,
    bg: "bg-white dark:bg-blue-300/20",
    border: "border border-gray-300 dark:border-slate-600",
    text: "text-gray-800 dark:text-white",
    iconColor: "#4285F4",
  },
  apple: {
    icon: "apple" as const,
    bg: "bg-black dark:bg-white",
    border: "border border-black dark:border-white",
    text: "text-white dark:text-black",
    iconColor: "#FFFFFF",
    iconColorDark: "#000000",
  },
};

export function SocialAuthButton({
  provider,
  label,
  onPress,
  isLoading,
  disabled,
}: SocialAuthButtonProps) {
  const config = PROVIDER_CONFIG[provider];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isLoading || disabled}
      activeOpacity={0.7}
      className={`flex-row items-center justify-center rounded-xl px-4 py-3.5 ${config.bg} ${config.border} ${
        disabled ? "opacity-50" : ""
      }`}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color="#6B7280" />
      ) : (
        <View className="flex-row items-center">
          <MaterialCommunityIcons
            name={config.icon}
            size={20}
            color={config.iconColor}
          />
          <Text
            className={`ml-3 text-base font-semibold ${config.text}`}
          >
            {label}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

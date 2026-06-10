import { View, Text, TouchableOpacity } from "react-native";

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  /** Optional left action (e.g. back button) */
  onBack?: () => void;
  /** Optional right element */
  rightElement?: React.ReactNode;
}

/**
 * Reusable screen header with consistent styling.
 * Theme-aware via NativeWind dark: variants.
 */
export function AppHeader({
  title,
  subtitle,
  onBack,
  rightElement,
}: AppHeaderProps) {
  return (
    <View className="flex-row items-center px-5 pb-2 pt-3">
      {/* Left */}
      <View className="w-10">
        {onBack && (
          <TouchableOpacity onPress={onBack} hitSlop={8} activeOpacity={0.7}>
            <Text className="text-2xl text-gray-600 dark:text-gray-400">‹</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Center */}
      <View className="flex-1 items-center">
        <Text className="text-lg font-bold text-gray-900 dark:text-white">
          {title}
        </Text>
        {subtitle && (
          <Text className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
            {subtitle}
          </Text>
        )}
      </View>

      {/* Right */}
      <View className="w-10 items-end">{rightElement}</View>
    </View>
  );
}

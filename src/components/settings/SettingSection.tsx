import { View, Text } from "react-native";

interface SettingSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function SettingSection({
  title,
  description,
  children,
}: SettingSectionProps) {
  return (
    <View className="mb-6">
      <Text className="mb-1 text-base font-bold text-gray-900 dark:text-white">
        {title}
      </Text>
      {description && (
        <Text className="mb-3 text-sm text-gray-500 dark:text-gray-400">
          {description}
        </Text>
      )}
      <View className="overflow-hidden rounded-2xl bg-gray-50 dark:bg-slate-800">
        {children}
      </View>
    </View>
  );
}

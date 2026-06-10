import { View, Text, Switch, Platform } from "react-native";
import { brandColors } from "@/config";

interface ToggleRowProps {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  isLast?: boolean;
}

export function ToggleRow({
  label,
  value,
  onValueChange,
  isLast = false,
}: ToggleRowProps) {
  return (
    <View
      className={`flex-row items-center justify-between px-4 py-3${
        isLast ? "" : " border-b border-gray-200 dark:border-slate-700"
      }`}
    >
      <Text className="flex-1 text-base text-gray-900 dark:text-white">
        {label}
      </Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{
          false: Platform.OS === "ios" ? "#D1D5DB" : "#9CA3AF",
          true: brandColors.primary,
        }}
        thumbColor={Platform.OS === "ios" ? "#FFFFFF" : value ? "#FFFFFF" : "#F3F4F6"}
        ios_backgroundColor="#D1D5DB"
      />
    </View>
  );
}

import { TouchableOpacity, Text } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { brandColors } from "@/config";

interface AppearanceOptionRowProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  isLast?: boolean;
}

export function AppearanceOptionRow({
  label,
  selected,
  onPress,
  isLast = false,
}: AppearanceOptionRowProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className={`flex-row items-center justify-between px-4 py-3.5${
        isLast ? "" : " border-b border-gray-200 dark:border-slate-700"
      }`}
    >
      <Text className="text-base text-gray-900 dark:text-white">{label}</Text>
      {selected && (
        <MaterialCommunityIcons
          name="check"
          size={20}
          color={brandColors.primary}
        />
      )}
    </TouchableOpacity>
  );
}

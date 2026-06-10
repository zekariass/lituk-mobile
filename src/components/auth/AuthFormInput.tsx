import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  type TextInputProps,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";

interface AuthFormInputProps extends Omit<TextInputProps, "style"> {
  label: string;
  error?: string | null;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  isPassword?: boolean;
}

export function AuthFormInput({
  label,
  error,
  icon,
  isPassword,
  ...rest
}: AuthFormInputProps) {
  const { colors, isDark } = useResolvedTheme();
  const [secure, setSecure] = useState(isPassword ?? false);

  return (
    <View className="mb-4">
      <Text className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </Text>

      <View
        className={`flex-row items-center rounded-xl border px-3 ${
          error
            ? "border-red-400 dark:border-red-600"
            : "border-gray-300 dark:border-slate-600"
        } bg-white dark:bg-slate-800`}
      >
        {icon && (
          <MaterialCommunityIcons
            name={icon}
            size={20}
            color={error ? "#F87171" : colors.textTertiary}
            style={{ marginRight: 8 }}
          />
        )}

        <TextInput
          className="flex-1 py-3 text-base text-gray-900 dark:text-white"
          placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
          secureTextEntry={secure}
          autoCapitalize="none"
          autoCorrect={false}
          {...rest}
        />

        {isPassword && (
          <TouchableOpacity
            onPress={() => setSecure((p) => !p)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <MaterialCommunityIcons
              name={secure ? "eye-off-outline" : "eye-outline"}
              size={22}
              color={colors.textTertiary}
            />
          </TouchableOpacity>
        )}
      </View>

      {error && (
        <Text className="mt-1 text-xs text-red-500 dark:text-red-400">
          {error}
        </Text>
      )}
    </View>
  );
}

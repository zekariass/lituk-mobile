import { View, Text } from "react-native";

interface EmptyStateProps {
  icon?: string;
  title?: string;
  message: string;
  textAlign?: "left" | "right" | "center";
  writingDirection?: "ltr" | "rtl";
}

/**
 * Reusable inline empty state.
 * Theme-aware — use when a list/section has no data.
 */
export function EmptyState({ icon = "📭", title, message, textAlign = "center", writingDirection }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center p-6">
      <Text className="text-4xl">{icon}</Text>
      {title && (
        <Text className={`mt-4 text-lg font-semibold text-gray-800 dark:text-white${textAlign === "center" ? " text-center" : ""}`} style={{ textAlign: textAlign === "center" ? "center" : textAlign, writingDirection }}>
          {title}
        </Text>
      )}
      <Text className={`text-base text-gray-500 dark:text-gray-400${title ? " mt-2" : " mt-4"}${textAlign === "center" ? " text-center" : ""}`} style={{ textAlign: textAlign === "center" ? "center" : textAlign, writingDirection }}>
        {message}
      </Text>
    </View>
  );
}

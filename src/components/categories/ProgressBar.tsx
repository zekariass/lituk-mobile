import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";

interface ProgressBarProps {
  label: string;
  percent: number;
  color?: string;
  /** Override the default "X%" text on the right (e.g. "5/20") */
  displayText?: string;
  /** Text direction for label */
  textAlign?: "left" | "right";
  /** Whether this is RTL layout */
  isRTL?: boolean;
  /** Whether the parent item is locked (affects label opacity/boldness) */
  isLocked?: boolean;
}

/**
 * Reusable progress bar with label and percentage text.
 * Matches the design reference: label on the left, colored bar, % on the right.
 */
export function ProgressBar({
  label,
  percent,
  color = "#3ECFA0",
  displayText,
  textAlign = "left",
  isRTL = false,
  isLocked = false,
}: ProgressBarProps) {
  const { t } = useTranslation();
  const clampedPercent = Math.min(100, Math.max(0, percent));

  return (
    <View style={{ flexDirection: isRTL ? "row-reverse" : "row" }} className="items-center gap-2">
      <Text className={`w-24 text-xs ${isLocked ? "text-gray-400 dark:text-gray-500" : "font-semibold text-gray-600 dark:text-gray-300"}`} style={{ textAlign }}>
        {label}
      </Text>
      <View className="h-2.5 flex-1 overflow-hidden rounded-full bg-gray-700/30 dark:bg-gray-700">
        <View
          className="h-full rounded-full"
          style={{
            width: `${clampedPercent}%`,
            backgroundColor: color,
          }}
        />
      </View>
      <Text className={`w-12 text-xs font-semibold text-gray-300 dark:text-gray-400 ${isRTL ? "text-left" : "text-right"}`}>
        {displayText ?? t("common.percentage", { value: Math.round(clampedPercent) })}
      </Text>
    </View>
  );
}

import { View } from "react-native";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";
import { brandColors } from "@/config";

interface SignProgressBarProps {
  progress: number; // 0-100
}

export function SignProgressBar({ progress }: SignProgressBarProps) {
  const { isDark } = useResolvedTheme();
  const clampedProgress = Math.min(100, Math.max(0, progress));

  return (
    <View
      className="h-1.5 w-full overflow-hidden rounded-full"
      style={{ backgroundColor: isDark ? "#334155" : "#E2E8F0" }}
    >
      <View
        className="h-full rounded-full"
        style={{
          width: `${clampedProgress}%`,
          backgroundColor: brandColors.primary,
        }}
      />
    </View>
  );
}

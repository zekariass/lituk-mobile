import { View, Text } from "react-native";
import { brandColors } from "@/config";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";

interface SignDotIndicatorsProps {
  total: number;
  current: number; // 0-indexed
}

const MAX_DOTS = 9;

export function SignDotIndicators({ total, current }: SignDotIndicatorsProps) {
  const { colors } = useResolvedTheme();
  const dotsToShow = Math.min(total, MAX_DOTS);
  const overflow = total > MAX_DOTS ? total - MAX_DOTS : 0;

  return (
    <View className="flex-row items-center justify-center" style={{ gap: 4 }}>
      {Array.from({ length: dotsToShow }, (_, i) => (
        <View
          key={i}
          className="rounded-full"
          style={{
            width: i === current ? 10 : 7,
            height: i === current ? 10 : 7,
            backgroundColor:
              i === current ? brandColors.primary : colors.textTertiary,
          }}
        />
      ))}
      {overflow > 0 && (
        <Text
          className="ml-1 text-xs font-medium"
          style={{ color: colors.textSecondary }}
        >
          +{overflow}
        </Text>
      )}
    </View>
  );
}

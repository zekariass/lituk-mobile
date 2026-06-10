import type { ReactNode } from "react";
import { Linking, Text, TouchableOpacity, View } from "react-native";
import { useTabletScale } from "@/hooks";

export function SectionHeading({ children }: { children: string }) {
  const { isTablet, scaledFontSize } = useTabletScale();
  return (
    <Text
      className="mb-2 mt-6 text-base font-bold text-gray-900 dark:text-white"
      style={isTablet ? { fontSize: scaledFontSize(17), lineHeight: scaledFontSize(24) } : undefined}
    >
      {children}
    </Text>
  );
}

export function Paragraph({ children }: { children: ReactNode }) {
  const { isTablet, scaledFontSize } = useTabletScale();
  return (
    <Text
      className="mb-3 text-sm leading-6 text-gray-700 dark:text-gray-300"
      style={isTablet ? { fontSize: scaledFontSize(15), lineHeight: scaledFontSize(24) } : undefined}
    >
      {children}
    </Text>
  );
}

export function BulletItem({ children }: { children: ReactNode }) {
  const { isTablet, scaledFontSize } = useTabletScale();
  const tabletBody = isTablet ? { fontSize: scaledFontSize(15), lineHeight: scaledFontSize(24) } : undefined;
  return (
    <View className="mb-1.5 flex-row ps-2">
      <Text className="me-2 text-sm text-gray-700 dark:text-gray-300" style={tabletBody}>•</Text>
      <Text className="flex-1 text-sm leading-6 text-gray-700 dark:text-gray-300" style={tabletBody}>
        {children}
      </Text>
    </View>
  );
}

export function SubHeading({ children }: { children: string }) {
  const { isTablet, scaledFontSize } = useTabletScale();
  return (
    <Text
      className="mb-1 mt-4 text-sm font-semibold text-gray-800 dark:text-gray-200"
      style={isTablet ? { fontSize: scaledFontSize(16), lineHeight: scaledFontSize(22) } : undefined}
    >
      {children}
    </Text>
  );
}

export function LinkText({
  href,
  children,
}: {
  href: string;
  children: string;
}) {
  const { isTablet, scaledFontSize } = useTabletScale();
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => Linking.openURL(href)}
    >
      <Text
        className="text-sm leading-6 text-blue-600 underline dark:text-blue-400"
        style={isTablet ? { fontSize: scaledFontSize(15), lineHeight: scaledFontSize(24) } : undefined}
      >
        {children}
      </Text>
    </TouchableOpacity>
  );
}

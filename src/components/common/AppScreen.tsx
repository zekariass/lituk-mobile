import { View, type ViewProps } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

interface AppScreenProps extends ViewProps {
  children: React.ReactNode;
  /** Use safe area insets (default: true) */
  safe?: boolean;
  /** Additional padding (default: none — screens control their own padding) */
  padded?: boolean;
  /** Which edges to apply safe-area insets to (default: all) */
  edges?: Edge[];
}

/**
 * Root layout wrapper for all app screens.
 * Handles safe area, background color (theme-aware), and consistent structure.
 */
export function AppScreen({
  children,
  safe = true,
  padded = false,
  edges,
  className,
  ...props
}: AppScreenProps) {
  const baseClass = `flex-1 bg-white dark:bg-slate-900${padded ? " px-5" : ""}`;
  const combinedClass = className ? `${baseClass} ${className}` : baseClass;

  if (safe) {
    return (
      <SafeAreaView className={combinedClass} edges={edges} {...props}>
        {children}
      </SafeAreaView>
    );
  }

  return (
    <View className={combinedClass} {...props}>
      {children}
    </View>
  );
}

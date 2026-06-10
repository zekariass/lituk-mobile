import { View, type ViewProps } from "react-native";

interface CardProps extends ViewProps {
  children: React.ReactNode;
  variant?: "default" | "elevated";
}

export function Card({ children, variant = "default", className, ...props }: CardProps) {
  const base =
    variant === "elevated"
      ? "rounded-2xl bg-white p-4 dark:bg-slate-800 shadow-md"
      : "rounded-2xl bg-gray-50 p-4 dark:bg-slate-800";
  const combined = className ? `${base} ${className}` : base;

  return (
    <View className={combined} {...props}>
      {children}
    </View>
  );
}

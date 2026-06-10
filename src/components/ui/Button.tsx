import { TouchableOpacity, Text, type TouchableOpacityProps } from "react-native";

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: "primary" | "secondary" | "outline";
  size?: "sm" | "md" | "lg";
}

const variantClasses = {
  primary: "bg-brand-primary",
  secondary: "bg-gray-200 dark:bg-slate-700",
  outline: "border border-brand-primary bg-transparent",
} as const;

const variantTextClasses = {
  primary: "text-white",
  secondary: "text-gray-900 dark:text-white",
  outline: "text-brand-primary",
} as const;

const sizeClasses = {
  sm: "px-4 py-2 rounded-lg",
  md: "px-6 py-3 rounded-xl",
  lg: "px-8 py-4 rounded-xl",
} as const;

const sizeTextClasses = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
} as const;

export function Button({
  title,
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonProps) {
  const base = `${variantClasses[variant]} ${sizeClasses[size]}`;
  const combined = className ? `${base} ${className}` : base;

  return (
    <TouchableOpacity className={combined} activeOpacity={0.8} {...props}>
      <Text className={`text-center font-semibold ${variantTextClasses[variant]} ${sizeTextClasses[size]}`}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

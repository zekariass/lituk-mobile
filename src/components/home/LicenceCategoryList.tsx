import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, useWindowDimensions } from "react-native";
import { useTranslation } from "react-i18next";
import { Car, Truck, Bus, Bike, HelpCircle } from "lucide-react-native";
import { brandColors } from "@/config";
import { RetryButton } from "@/components/common";
import type { LicenceCategoryResponse } from "@/types/licenceCategory";

interface LicenceCategoryListProps {
  categories: LicenceCategoryResponse[];
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
  selectedCategoryId: number | null;
  onSelectCategory: (category: LicenceCategoryResponse) => void;
}

function getCategoryIcon(code: string) {
  const upperCode = code.toUpperCase();
  switch (upperCode) {
    case "CAR":
      return { Icon: Car, color: "#EF4444" }; // red
    case "HGV":
      return { Icon: Truck, color: "#000000" }; // black
    case "BUS":
      return { Icon: Bus, color: "#06B6D4" }; // cyan
    case "MOTORCYCLE":
      return { Icon: Bike, color: "#22C55E" }; // green
    default:
      return { Icon: HelpCircle, color: brandColors.primary };
  }
}

function CategoryItem({
  item,
  isSelected,
  onPress,
  dimScale,
}: {
  item: LicenceCategoryResponse;
  isSelected: boolean;
  onPress: () => void;
  dimScale: number;
}) {
  const { Icon, color } = getCategoryIcon(item.code);
  const containerWidth = Math.round(96 * dimScale);
  const iconBoxSize = Math.round(80 * dimScale);
  const iconSize = Math.round(48 * dimScale);
  const labelSize = Math.round(15 * (dimScale >= 1.5 ? 1.3 : 1));

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className="items-center"
      style={{ width: containerWidth, marginEnd: Math.round(16 * dimScale) }}
    >
      <View
        className={`items-center justify-center rounded-2xl border-2 ${
          isSelected
            ? "border-brand-primary bg-brand-primary/10"
            : "border-transparent bg-gray-100 dark:bg-slate-800"
        }`}
        style={{ width: iconBoxSize, height: iconBoxSize }}
      >
        <Icon size={iconSize} color={color} strokeWidth={2} />
      </View>
      <Text
        className={`mt-2 text-center font-medium ${
          isSelected ? "text-brand-primary" : "text-gray-700 dark:text-gray-300"
        }`}
        style={{ fontSize: labelSize }}
        numberOfLines={2}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  );
}

export function LicenceCategoryList({
  categories,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  selectedCategoryId,
  onSelectCategory,
}: LicenceCategoryListProps) {
  const { t } = useTranslation();
  const { width: screenWidth } = useWindowDimensions();

  if (isLoading) {
    return (
      <View className="items-center py-6">
        <ActivityIndicator size="small" color={brandColors.primary} />
      </View>
    );
  }

  if (isError) {
    return (
      <View className="items-center py-4">
        <Text className="mb-2 text-sm text-gray-500 dark:text-gray-400">
          {t("home.categoriesError")}
        </Text>
        {__DEV__ && errorMessage ? (
          <Text className="mb-2 text-xs text-red-400">{errorMessage}</Text>
        ) : null}
        <RetryButton onRetry={onRetry} />
      </View>
    );
  }

  if (categories.length === 0) {
    return (
      <View className="items-center py-4">
        <Text className="text-sm text-gray-500 dark:text-gray-400">
          {t("home.categoriesEmpty")}
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={categories}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => {
        const dimScale = screenWidth >= 768 ? 1.5 : 1;
        return (
          <CategoryItem
            item={item}
            isSelected={item.id === selectedCategoryId}
            onPress={() => onSelectCategory(item)}
            dimScale={dimScale}
          />
        );
      }}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingRight: 16 }}
    />
  );
}

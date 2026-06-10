import { View } from "react-native";

interface CategoryListSkeletonProps {
  count?: number;
}

/**
 * Loading skeleton for the category list.
 * Shows placeholder cards while data loads.
 */
export function CategoryListSkeleton({ count = 4 }: CategoryListSkeletonProps) {
  return (
    <View className="gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <View
          key={i}
          className="rounded-xl border border-gray-200 p-4 dark:border-slate-700"
        >
          <View className="flex-row items-center">
            {/* Icon placeholder */}
            <View className="mr-3 h-11 w-11 rounded-xl bg-gray-200 dark:bg-slate-700" />
            {/* Text placeholder */}
            <View className="flex-1">
              <View className="h-4 w-3/5 rounded bg-gray-200 dark:bg-slate-700" />
              <View className="mt-2 h-3 w-2/5 rounded bg-gray-200 dark:bg-slate-700" />
            </View>
            {/* Chevron placeholder */}
            <View className="h-6 w-6 rounded bg-gray-200 dark:bg-slate-700" />
          </View>
          {/* Progress bar placeholders */}
          <View className="mt-3 gap-2">
            <View className="h-2.5 w-full rounded-full bg-gray-200 dark:bg-slate-700" />
            <View className="h-2.5 w-full rounded-full bg-gray-200 dark:bg-slate-700" />
          </View>
        </View>
      ))}
    </View>
  );
}

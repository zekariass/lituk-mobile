import { View, Text, TouchableOpacity, Image, ScrollView, useWindowDimensions } from "react-native";
import { useSubscriptionStore } from "@/store/subscription";
import type { LanguageInfo } from "@/types";

interface LanguageSwitcherProps {
  languages: LanguageInfo[];
  selectedLanguageId: number | null;
  onSelectLanguage: (language: LanguageInfo) => void;
}

/**
 * Reusable responsive language grid.
 * Each item shows [flag] [CODE]. Selected item is highlighted with brand color.
 * Designed to be shared across Home and any future screen that needs language selection.
 */
export function LanguageSwitcher({
  languages,
  selectedLanguageId,
  onSelectLanguage,
}: LanguageSwitcherProps) {
  const { width: screenWidth } = useWindowDimensions();
  const dimScale = screenWidth >= 768 ? 1.5 : 1;
  const pad = Math.round(8 * dimScale);
  const gap = Math.round(8 * dimScale);
  const flagW = Math.round(28 * dimScale);
  const flagH = Math.round(20 * dimScale);

  const isPremium = useSubscriptionStore((s) => s.isPremium);
  const hasTranslation = useSubscriptionStore((s) => s.hasTranslation);

  // Hide switcher for users with full_access_without_translation entitlement.
  // Show for trial users (no subscription) and full_access_with_translation users.
  if (isPremium && !hasTranslation) return null;

  if (languages.length === 0) return null;

  return (
    <View
      className="rounded-xl bg-slate-100 dark:bg-slate-800/60"
      style={{ paddingHorizontal: pad, paddingVertical: pad }}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap, paddingHorizontal: 2, paddingVertical: 2 }}
      >
        {languages.map((lang) => {
          const isSelected = lang.id === selectedLanguageId;
          return (
            <TouchableOpacity
              key={lang.id}
              onPress={() => onSelectLanguage(lang)}
              className={`flex-row items-center rounded-lg border ${
                isSelected
                  ? "border-brand-primary bg-brand-primary/10"
                  : "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800"
              }`}
              style={{ paddingHorizontal: pad, paddingVertical: pad }}
              activeOpacity={0.7}
            >
              {lang.flagUrl ? (
                <Image
                  source={{ uri: lang.flagUrl }}
                  style={{ width: flagW, height: flagH, marginEnd: Math.round(6 * dimScale) }}
                  className="rounded-sm"
                  resizeMode="cover"
                />
              ) : null}
              <Text
                className={`text-sm font-semibold ${
                  isSelected
                    ? "text-brand-primary"
                    : "text-gray-900 dark:text-white"
                }`}
              >
                {lang.shortDisplayName}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

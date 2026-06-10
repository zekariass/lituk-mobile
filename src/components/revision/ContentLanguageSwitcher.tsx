import { View, Text, TouchableOpacity, Image } from "react-native";
import type { AuthUserLanguageInfo } from "@/types/auth";

interface ContentLanguageSwitcherProps {
  userLanguages: AuthUserLanguageInfo[];
  activeLanguageCode: string;
  onSelectLanguage: (code: string, direction: "ltr" | "rtl") => void;
}

export function ContentLanguageSwitcher({
  userLanguages,
  activeLanguageCode,
  onSelectLanguage,
}: ContentLanguageSwitcherProps) {
  if (!userLanguages || userLanguages.length === 0) return null;

  return (
    <View className="flex-row flex-wrap gap-2">
      {userLanguages.map((ul) => {
        const lang = ul.language;
        const isSelected = lang.code === activeLanguageCode;
        return (
          <TouchableOpacity
            key={ul.id}
            onPress={() => onSelectLanguage(lang.code, lang.direction)}
            className={`flex-row items-center rounded-lg border px-2.5 py-1.5 ${
              isSelected
                ? "border-brand-primary bg-brand-primary/10"
                : "border-slate-300 bg-gray-100 dark:border-slate-600 dark:bg-slate-800"
            }`}
            activeOpacity={0.7}
          >
            {lang.flagUrl ? (
              <Image
                source={{ uri: lang.flagUrl }}
                className="mr-1.5 h-4 w-6 rounded-sm"
                resizeMode="cover"
              />
            ) : null}
            <Text
              className={`text-xs font-bold ${
                isSelected
                  ? "text-brand-primary"
                  : "text-gray-900 dark:text-white"
              }`}
            >
              [{lang.shortDisplayName || lang.code.toUpperCase()}]
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

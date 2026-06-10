import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import { normalizeTipText, sortAssets } from "@/utils/content-utils";
import { sanitizeHtml } from "@/utils/html-utils";
import { AssetRenderer } from "./ImageViewer";
import type { Tip } from "@/types/revision";
import type { AuthUserLanguageInfo } from "@/types/auth";

interface TipsPanelProps {
  tips: Tip[];
  contentLanguage: string;
  contentDirection: "ltr" | "rtl";
  userLanguages: AuthUserLanguageInfo[];
  onLanguageChange: (code: string, direction: "ltr" | "rtl") => void;
}

export function TipsPanel({
  tips,
  contentLanguage,
  contentDirection,
  userLanguages,
  onLanguageChange,
}: TipsPanelProps) {
  const { t } = useTranslation();
  const isRTL = contentDirection === "rtl";

  if (tips.length === 0) return null;

  return (
    <View className="mt-3 rounded-xl border border-amber-300/50 bg-amber-50/50 p-4 dark:border-amber-700/30 dark:bg-amber-900/10">
      <View className="mb-3 flex-row items-center justify-between">
        <Text className="text-sm font-bold text-amber-700 dark:text-amber-400">
          {t("question.tips")}
        </Text>
      </View>

      {tips.map((tip, idx) => {
        const tipText = normalizeTipText(tip, contentLanguage);
        const tipAssets = sortAssets(tip.assets);

        return (
          <View key={tip.id ?? idx} className={idx > 0 ? "mt-3 border-t border-amber-200/50 pt-3 dark:border-amber-700/20" : ""}>
            <Text className="mb-1 text-xs font-semibold text-amber-600 dark:text-amber-500">
              {t("question.tipNumber", { number: idx + 1 })}
            </Text>

            {tipText ? (
              <Text
                className="text-sm leading-5 text-gray-800 dark:text-gray-200"
                style={{
                  textAlign: "justify",
                  writingDirection: contentDirection,
                }}
              >
                {sanitizeHtml(tipText)}
              </Text>
            ) : null}

            {/* Assets shown AFTER tip text */}
            {tipAssets.length > 0 && (
              <View className="mt-2">
                <AssetRenderer assets={tipAssets} />
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

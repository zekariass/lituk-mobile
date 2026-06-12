import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import { normalizeExplanationText, getBilingualText, sortAssets } from "@/utils/content-utils";
import { useShowOriginalAndTranslationStore } from "@/store/app";
import { sanitizeHtml } from "@/utils/html-utils";
import { AssetRenderer } from "./ImageViewer";
import type { Explanation } from "@/types/revision";
import type { AuthUserLanguageInfo } from "@/types/auth";

interface ExplanationPanelProps {
  explanation: Explanation;
  contentLanguage: string;
  contentDirection: "ltr" | "rtl";
  userLanguages: AuthUserLanguageInfo[];
  onLanguageChange: (code: string, direction: "ltr" | "rtl") => void;
}

export function ExplanationPanel({
  explanation,
  contentLanguage,
  contentDirection,
  userLanguages,
  onLanguageChange,
}: ExplanationPanelProps) {
  const { t } = useTranslation();
  const isRTL = contentDirection === "rtl";
  const showOriginalAndTranslation = useShowOriginalAndTranslationStore(
    (s) => s.showOriginalAndTranslation,
  );

  const translatedText = normalizeExplanationText(explanation, contentLanguage);
  const originalText = explanation?.text ?? "";
  const { primary: explanationPrimary, secondary: explanationSecondary } = getBilingualText(
    originalText,
    translatedText,
    contentLanguage,
    showOriginalAndTranslation,
  );
  const assets = sortAssets(explanation.assets);

  if (!explanationPrimary && assets.length === 0) return null;

  return (
    <View className="mt-3 rounded-xl border border-brand-primary/30 bg-brand-primary/5 p-4 dark:bg-brand-primary/10">
      <View className="mb-3 flex-row items-center justify-between">
        <Text className="text-sm font-bold text-brand-primary">
          {t("question.explanation")}
        </Text>
      </View>

      {explanationPrimary ? (
        <Text
          className="text-sm leading-5 text-gray-800 dark:text-gray-200"
          style={{
            textAlign: "justify",
            writingDirection: contentDirection,
          }}
        >
          {sanitizeHtml(explanationPrimary)}
        </Text>
      ) : null}
      {explanationSecondary ? (
        <Text
          className="mt-2 text-xs italic leading-5 text-gray-500 dark:text-gray-400"
          style={{
            textAlign: "justify",
            writingDirection: contentDirection,
          }}
        >
          {sanitizeHtml(explanationSecondary)}
        </Text>
      ) : null}

      {/* Assets shown AFTER explanation text */}
      {assets.length > 0 && (
        <View className="mt-3">
          <AssetRenderer assets={assets} />
        </View>
      )}
    </View>
  );
}

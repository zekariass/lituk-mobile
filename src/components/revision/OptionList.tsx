import { View, Text, TouchableOpacity, Image, useWindowDimensions } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getLocalizedText, getBilingualText } from "@/utils/content-utils";
import { useShowOriginalAndTranslationStore } from "@/store/app";
import { getAssetUrl } from "@/utils/asset-url";
import type { QuestionOption } from "@/types/revision";

interface OptionListProps {
  options: QuestionOption[];
  selectedOptionIds: number[];
  correctOptionIds?: number[];
  answerLocked: boolean;
  onToggleOption: (optionId: number) => void;
  contentLanguage: string;
  contentDirection: "ltr" | "rtl";
}

type OptionVisualState =
  | "default"
  | "selected"
  | "correct"
  | "incorrect"
  | "revealCorrect"
  | "dimmed";

function getOptionState(
  option: QuestionOption,
  selectedOptionIds: number[] = [],
  correctOptionIds?: number[],
  answerLocked?: boolean,
): OptionVisualState {
  const isSelected = selectedOptionIds.includes(option.id);
  const isCorrect = correctOptionIds?.includes(option.id) ?? false;

  if (!selectedOptionIds || selectedOptionIds.length === 0) return "default";

  if (answerLocked) {
    if (isSelected && isCorrect) return "correct";
    if (isSelected && !isCorrect) return "incorrect";
    if (!isSelected && isCorrect) return "revealCorrect";
    return isSelected ? "selected" : "dimmed";
  }

  return isSelected ? "selected" : "default";
}

interface OptionStyle {
  borderColor: string;
  backgroundColor: string;
  textColor: string;
  icon: string | null;
  iconColor: string;
}

const stateStyleMap: Record<OptionVisualState, OptionStyle> = {
  default: {
    borderColor: "#D1D5DB",
    backgroundColor: "#F9FAFB",
    textColor: "#1F2937",
    icon: null,
    iconColor: "",
  },
  selected: {
    borderColor: "#1B6B4A",
    backgroundColor: "rgba(27,107,74,0.1)",
    textColor: "#1B6B4A",
    icon: "radiobox-marked",
    iconColor: "#1B6B4A",
  },
  correct: {
    borderColor: "#22C55E",
    backgroundColor: "rgba(34,197,94,0.1)",
    textColor: "#15d85c",
    icon: "check-circle",
    iconColor: "#22C55E",
  },
  incorrect: {
    borderColor: "#EF4444",
    backgroundColor: "rgba(239,68,68,0.1)",
    textColor: "#dc1c1c",
    icon: "close-circle",
    iconColor: "#EF4444",
  },
  revealCorrect: {
    borderColor: "#22C55E",
    backgroundColor: "rgba(34,197,94,0.05)",
    textColor: "#15d85c",
    icon: "check-circle-outline",
    iconColor: "#22C55E",
  },
  dimmed: {
    borderColor: "#F3F4F6",
    backgroundColor: "#F9FAFB",
    textColor: "#D1D5DB",
    icon: null,
    iconColor: "",
  },
};

export function OptionList({
  options,
  selectedOptionIds,
  correctOptionIds,
  answerLocked,
  onToggleOption,
  contentLanguage,
  contentDirection,
}: OptionListProps) {
  const isRTL = contentDirection === "rtl";
  const { width: screenWidth } = useWindowDimensions();
  const fontScale = screenWidth >= 768 ? 1.3 : 1;

  const showOriginalAndTranslation = useShowOriginalAndTranslationStore(
    (s) => s.showOriginalAndTranslation,
  );

  const hasAssets = options.some((o) => o.asset?.url);

  if (hasAssets) {
    // Pair options into rows of 2: [A,B], [C,D], ...
    const rows: QuestionOption[][] = [];
    for (let i = 0; i < options.length; i += 2) {
      rows.push(options.slice(i, i + 2));
    }

    return (
      <View style={{ marginTop: 12, gap: 10 }}>
        {rows.map((row, rowIdx) => (
          <View
            key={rowIdx}
            style={{
              flexDirection: "row",
              gap: 10,
            }}
          >
            {row.map((option, colIdx) => {
              const globalIndex = rowIdx * 2 + colIdx;
              const optionLabel = String.fromCharCode(65 + globalIndex);
              const state = getOptionState(option, selectedOptionIds, correctOptionIds, answerLocked);
              const styles = stateStyleMap[state];
              const translatedOptionText = getLocalizedText(
                option.text,
                option.translations,
                contentLanguage,
                ["text", "body", "label"],
              );
              const { primary: optionPrimary, secondary: optionSecondary } = getBilingualText(
                option.text,
                translatedOptionText,
                contentLanguage,
                showOriginalAndTranslation,
              );
              const imageUri = option.asset?.url ? getAssetUrl(option.asset.url) : null;

              return (
                <TouchableOpacity
                  key={option.id}
                  onPress={() => onToggleOption(option.id)}
                  disabled={answerLocked}
                  activeOpacity={0.7}
                  style={{
                    flex: 1,
                    borderWidth: 2,
                    borderColor: styles.borderColor,
                    backgroundColor: styles.backgroundColor,
                    borderRadius: 12,
                    overflow: "hidden",
                  }}
                >
                  {imageUri && (
                    <Image
                      source={{ uri: imageUri }}
                      style={{
                        width: "100%",
                        aspectRatio: 4 / 3,
                      }}
                      resizeMode="contain"
                    />
                  )}
                  <View
                    style={{
                      flexDirection: isRTL ? "row-reverse" : "row",
                      alignItems: "center",
                      paddingHorizontal: 8,
                      paddingVertical: 6,
                    }}
                  >
                    {styles.icon && (
                      <MaterialCommunityIcons
                        name={styles.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                        size={16}
                        color={styles.iconColor}
                        style={isRTL ? { marginLeft: 4 } : { marginRight: 4 }}
                      />
                    )}
                    <Text
                      style={{
                        fontSize: Math.round(13 * fontScale),
                        fontWeight: "700",
                        color: styles.textColor,
                        marginRight: isRTL ? 0 : 4,
                        marginLeft: isRTL ? 4 : 0,
                      }}
                    >
                      {optionLabel}.
                    </Text>
                    <View style={{ flex: 1, flexDirection: "column" }}>
                      {optionPrimary ? (
                        <Text
                          numberOfLines={2}
                          style={{
                            fontSize: Math.round(12 * fontScale),
                            fontWeight: "500",
                            color: styles.textColor,
                            textAlign: isRTL ? "right" : "left",
                            writingDirection: contentDirection,
                          }}
                        >
                          {optionPrimary}
                        </Text>
                      ) : null}
                      {optionSecondary ? (
                        <Text
                          numberOfLines={2}
                          style={{
                            fontSize: Math.round(11 * fontScale),
                            fontWeight: "500",
                            color: styles.textColor,
                            textAlign: isRTL ? "right" : "left",
                            writingDirection: contentDirection,
                            fontStyle: "italic",
                            opacity: 0.75,
                            marginTop: 2,
                          }}
                        >
                          {optionSecondary}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
    );
  }

  return (
    <View style={{ marginTop: 12, gap: 8 }}>
      {options.map((option, index) => {
        const optionLabel = String.fromCharCode(65 + index);
        const state = getOptionState(option, selectedOptionIds, correctOptionIds, answerLocked);
        const styles = stateStyleMap[state];
        const translatedOptionText = getLocalizedText(
          option.text,
          option.translations,
          contentLanguage,
          ["text", "body", "label"],
        );
        const { primary: optionPrimary, secondary: optionSecondary } = getBilingualText(
          option.text,
          translatedOptionText,
          contentLanguage,
          showOriginalAndTranslation,
        );

        return (
          <TouchableOpacity
            key={option.id}
            onPress={() => onToggleOption(option.id)}
            disabled={answerLocked}
            activeOpacity={0.7}
            style={{
              borderWidth: 2,
              borderColor: styles.borderColor,
              backgroundColor: styles.backgroundColor,
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 12,
            }}
          >
            <View
              style={{
                flexDirection: isRTL ? "row-reverse" : "row",
                alignItems: "center",
              }}
            >
              {styles.icon && (
                <MaterialCommunityIcons
                  name={styles.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                  size={22}
                  color={styles.iconColor}
                  style={isRTL ? { marginLeft: 8 } : { marginRight: 8 }}
                />
              )}
              <Text
                style={{
                  fontSize: Math.round(16 * fontScale),
                  fontWeight: "700",
                  color: styles.textColor,
                  marginRight: isRTL ? 0 : 8,
                  marginLeft: isRTL ? 8 : 0,
                  minWidth: 20,
                }}
              >
                {optionLabel}.
              </Text>
              <View style={{ flex: 1, flexDirection: "column" }}>
                <Text
                  style={{
                    fontSize: Math.round(16 * fontScale),
                    fontWeight: "500",
                    color: styles.textColor,
                    textAlign: isRTL ? "right" : "left",
                    writingDirection: contentDirection,
                  }}
                >
                  {optionPrimary}
                </Text>
                {optionSecondary && (
                  <Text
                    style={{
                      fontSize: Math.round(14 * fontScale),
                      fontWeight: "500",
                      color: styles.textColor,
                      textAlign: isRTL ? "right" : "left",
                      writingDirection: contentDirection,
                      fontStyle: "italic",
                      opacity: 0.75,
                      marginTop: 2,
                    }}
                  >
                    {optionSecondary}
                  </Text>
                )}
              </View>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

import { useMemo } from "react";
import { useLanguageStore } from "@/store/language";

/**
 * Reusable hook that provides RTL/LTR layout utilities based on the
 * currently selected content language direction.
 *
 * Returns direction-aware values for styling translated content.
 */
export function useContentDirection() {
  const contentDirection = useLanguageStore((s) => s.contentDirection);

  const isRTL = contentDirection === "rtl";

  const direction = useMemo(
    () => ({
      /** Whether the current content direction is RTL */
      isRTL,
      /** Text alignment: "right" for RTL, "left" for LTR */
      textAlign: (isRTL ? "right" : "left") as "right" | "left",
      /** I18n writingDirection prop for Text components */
      writingDirection: contentDirection,
      /** Flex direction for horizontal rows with text + icons */
      rowDirection: (isRTL ? "row-reverse" : "row") as "row" | "row-reverse",
      /** Margin/padding side that should be "leading" */
      leading: isRTL ? "right" : "left" as const,
      /** Margin/padding side that should be "trailing" */
      trailing: isRTL ? "left" : "right" as const,
    }),
    [contentDirection, isRTL],
  );

  return direction;
}

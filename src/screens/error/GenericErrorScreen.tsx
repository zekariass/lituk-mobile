import { useTranslation } from "react-i18next";
import { AppScreen, ErrorState } from "@/components/common";

interface GenericErrorScreenProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

/**
 * Full-screen generic error view.
 * Theme-aware. Use for unrecoverable / top-level errors.
 */
export function GenericErrorScreen({
  title,
  message,
  onRetry,
}: GenericErrorScreenProps) {
  const { t } = useTranslation();

  return (
    <AppScreen>
      <ErrorState
        icon="😕"
        title={title ?? t("common.errorTitle")}
        message={message ?? t("common.errorMessage")}
        onRetry={onRetry}
      />
    </AppScreen>
  );
}

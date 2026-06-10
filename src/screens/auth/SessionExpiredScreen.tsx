import { useTranslation } from "react-i18next";
import { AppScreen, ErrorState } from "@/components/common";
import { useAuthStore } from "@/store/auth";

interface SessionExpiredScreenProps {
  onRetry?: () => void;
}

/**
 * Full-screen session expired / recovery view.
 * Shown when guest or user session cannot be restored.
 * Guest: retry refresh. User: route to login (placeholder).
 */
export function SessionExpiredScreen({ onRetry }: SessionExpiredScreenProps) {
  const { t } = useTranslation();
  const userType = useAuthStore((s) => s.userType);

  const title =
    userType === "user"
      ? t("session.expiredTitle")
      : t("session.recoveryTitle");

  const message =
    userType === "user"
      ? t("session.signInAgain")
      : t("session.recoveryMessage");

  return (
    <AppScreen>
      <ErrorState
        icon="🔐"
        title={title}
        message={message}
        onRetry={onRetry}
      />
    </AppScreen>
  );
}

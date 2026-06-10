import { useState, useCallback } from "react";
import { registerUser, upgradeGuestAccount } from "@/services/auth/authService";
import { useAuthStore } from "@/store/auth";
import { useJurisdictionStore } from "@/store/jurisdiction";
import { useSubscriptionStore } from "@/store/subscription";
import { extractAuthError } from "@/utils/validation";
import { isSDKAvailable } from "@/services/subscriptionService";
import { clearUserDataOnSignIn } from "@/utils/dataClear";
import type { GuestUpgradeProvider } from "@/types/auth";

interface UseSignUpReturn {
  isLoading: boolean;
  error: string | null;
  signUp: (
    email: string,
    password: string,
    fullName?: string,
  ) => Promise<boolean>;
  clearError: () => void;
}

/**
 * Hook that orchestrates the email/password sign-up flow.
 * Uses the active jurisdictionId from the jurisdiction store.
 */
export function useSignUp(): UseSignUpReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setAuthFromResponse = useAuthStore((s) => s.setAuthFromResponse);
  const setPremiumState = useSubscriptionStore((s) => s.setPremiumState);
  const isGuest = useAuthStore((s) => s.isGuest);
  const jurisdictionId = useJurisdictionStore((s) => s.jurisdiction?.id ?? null);

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      fullName?: string,
    ): Promise<boolean> => {
      if (!jurisdictionId) {
        setError("auth.errors.missingJurisdiction");
        return false;
      }

      setIsLoading(true);
      setError(null);

      try {
        if (isGuest) {
          // Guest → upgrade via POST /auth/upgrade
          const response = await upgradeGuestAccount({
            provider: "email" as GuestUpgradeProvider,
            email: email.trim(),
            password,
            fullName: fullName?.trim() || null,
            jurisdictionId,
            languageIds: [],
          });
          // Clear old guest data only after upgrade succeeds
          clearUserDataOnSignIn();
          await setAuthFromResponse(response);
        } else {
          // Normal registration via POST /auth/register
          const response = await registerUser({
            email: email.trim(),
            password,
            fullName: fullName?.trim() || undefined,
            jurisdictionId,
          });
          await setAuthFromResponse(response);
        }

        // Best-effort RC identity + read-only subscription check
        // Do NOT call restorePurchases() automatically — it sends the Apple receipt
        // and can re-attach old transactions to this customer.
        const userId = useAuthStore.getState().userId;
        if (userId && isSDKAvailable()) {
          try {
            const { identifyUser, refreshCustomerInfo, hasPremiumEntitlement } =
              await import("@/services/revenueCatService");
            await identifyUser(userId);
            try {
              const info = await refreshCustomerInfo();
              setPremiumState(hasPremiumEntitlement(info), info);
              if (__DEV__) {
                console.log("[SignUp] Subscription check completed, isPremium:", hasPremiumEntitlement(info));
                console.log("[SignUp] Active entitlements:", Object.keys(info.entitlements.active));
              }
            } catch (refreshErr) {
              if (__DEV__)
                console.log("[SignUp] RC subscription check failed (non-blocking):", refreshErr);
            }
          } catch (rcErr) {
            if (__DEV__)
              console.log("[SignUp] RC identify failed (non-blocking):", rcErr);
          }
        }

        return true;
      } catch (err) {
        setError(extractAuthError(err, isGuest ? "auth.errors.upgradeFailed" : "auth.errors.registrationFailed"));
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [setAuthFromResponse, setPremiumState, jurisdictionId, isGuest],
  );

  const clearError = useCallback(() => setError(null), []);

  return { isLoading, error, signUp, clearError };
}

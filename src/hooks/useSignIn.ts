import { useState, useCallback } from "react";
import { loginUser } from "@/services/auth/authService";
import { useAuthStore } from "@/store/auth";
import { useSubscriptionStore } from "@/store/subscription";
import { extractAuthError } from "@/utils/validation";
import { isSDKAvailable } from "@/services/subscriptionService";
import { clearUserDataOnSignIn } from "@/utils/dataClear";

interface UseSignInReturn {
  isLoading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<boolean>;
  clearError: () => void;
}

/**
 * Hook that orchestrates the email/password sign-in flow.
 * Calls the backend, saves tokens + metadata, and updates auth store.
 */
export function useSignIn(): UseSignInReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setAuthFromResponse = useAuthStore((s) => s.setAuthFromResponse);
  const setPremiumState = useSubscriptionStore((s) => s.setPremiumState);
  const isGuest = useAuthStore((s) => s.isGuest);

  const signIn = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await loginUser({ email: email.trim(), password });
        
        // Clear old guest data if transitioning from guest to user
        if (isGuest) {
          clearUserDataOnSignIn();
        }
        
        await setAuthFromResponse(response);

        // Best-effort RC identity + read-only subscription check
        // Do NOT call restorePurchases() automatically — it sends the Apple receipt
        // and can re-attach old transactions to this customer.
        if (isSDKAvailable()) {
          try {
            const { identifyUser, refreshCustomerInfo, hasPremiumEntitlement } =
              await import("@/services/revenueCatService");
            await identifyUser(response.userId);
            try {
              const info = await refreshCustomerInfo();
              setPremiumState(hasPremiumEntitlement(info), info);
              if (__DEV__) {
                console.log("[SignIn] Subscription check completed, isPremium:", hasPremiumEntitlement(info));
                console.log("[SignIn] Active entitlements:", Object.keys(info.entitlements.active));
              }
            } catch (refreshErr) {
              if (__DEV__)
                console.log("[SignIn] RC subscription check failed (non-blocking):", refreshErr);
            }
          } catch (rcErr) {
            if (__DEV__)
              console.log("[SignIn] RC identify failed (non-blocking):", rcErr);
          }
        }

        return true;
      } catch (err) {
        setError(extractAuthError(err, "auth.errors.loginFailed"));
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [setAuthFromResponse, setPremiumState, isGuest],
  );

  const clearError = useCallback(() => setError(null), []);

  return { isLoading, error, signIn, clearError };
}

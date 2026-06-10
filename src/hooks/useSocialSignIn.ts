import { useState, useCallback } from "react";
import { loginWithGoogle, loginWithApple, upgradeGuestAccount } from "@/services/auth/authService";
import {
  getGoogleIdToken,
  getAppleIdToken,
} from "@/services/auth/socialAuthService";
import { useAuthStore } from "@/store/auth";
import { useJurisdictionStore } from "@/store/jurisdiction";
import { useSubscriptionStore } from "@/store/subscription";
import { extractAuthError, isProviderConflictError } from "@/utils/validation";
import { isSDKAvailable } from "@/services/subscriptionService";
import { clearUserDataOnSignIn } from "@/utils/dataClear";
import type { AuthResponse } from "@/types/auth";

interface UseSocialSignInReturn {
  isLoading: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<boolean>;
  signInWithApple: () => Promise<boolean>;
  clearError: () => void;
}

/**
 * Hook that orchestrates social sign-in flows (Google / Apple).
 * Obtains the native ID token, sends it to the backend, saves auth state.
 */
export function useSocialSignIn(): UseSocialSignInReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setAuthFromResponse = useAuthStore((s) => s.setAuthFromResponse);
  const jurisdictionId = useJurisdictionStore((s) => s.jurisdiction?.id ?? null);
  const setPremiumState = useSubscriptionStore((s) => s.setPremiumState);
  const isGuest = useAuthStore((s) => s.isGuest);

  const identifyAfterSignIn = useCallback(async (response: AuthResponse) => {
    if (!isSDKAvailable()) return;
    // Do NOT call restorePurchases() automatically — it sends the Apple receipt
    // and can re-attach old transactions to this customer.
    try {
      const { identifyUser, refreshCustomerInfo, hasPremiumEntitlement } =
        await import("@/services/revenueCatService");
      await identifyUser(response.userId);
      try {
        const info = await refreshCustomerInfo();
        setPremiumState(hasPremiumEntitlement(info), info);
        if (__DEV__) {
          console.log("[SocialSignIn] Subscription check completed, isPremium:", hasPremiumEntitlement(info));
          console.log("[SocialSignIn] Active entitlements:", Object.keys(info.entitlements.active));
        }
      } catch (refreshErr) {
        if (__DEV__)
          console.log("[SocialSignIn] RC subscription check failed (non-blocking):", refreshErr);
      }
    } catch (rcErr) {
      if (__DEV__)
        console.log("[SocialSignIn] RC identify failed (non-blocking):", rcErr);
    }
  }, [setPremiumState]);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const idToken = await getGoogleIdToken();

      let response;
      if (isGuest) {
        // Guest → upgrade via POST /auth/upgrade
        response = await upgradeGuestAccount({
          provider: "google",
          idToken,
          jurisdictionId,
          languageIds: [],
        });
        clearUserDataOnSignIn();
      } else {
        response = await loginWithGoogle({
          idToken,
          jurisdictionId,
          languageIds: [],
        });
      }
      
      await setAuthFromResponse(response);
      await identifyAfterSignIn(response);
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg === "GOOGLE_SIGN_IN_CANCELLED") {
        // User dismissed the modal — not an error
        return false;
      }
      if (msg === "GOOGLE_NOT_CONFIGURED" || msg === "GOOGLE_SDK_UNAVAILABLE") {
        setError("auth.errors.googleNotConfigured");
      } else if (isProviderConflictError(err)) {
        setError("auth.errors.providerConflict");
      } else {
        setError(extractAuthError(err, "auth.errors.googleFailed"));
      }
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [setAuthFromResponse, jurisdictionId, identifyAfterSignIn, isGuest]);

  const signInWithApple = useCallback(async (): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const idToken = await getAppleIdToken();

      let response;
      if (isGuest) {
        // Guest → upgrade via POST /auth/upgrade
        response = await upgradeGuestAccount({
          provider: "apple",
          idToken,
          jurisdictionId,
          languageIds: [],
        });
        clearUserDataOnSignIn();
      } else {
        response = await loginWithApple({
          idToken,
          jurisdictionId,
          languageIds: [],
        });
      }
      
      await setAuthFromResponse(response);
      await identifyAfterSignIn(response);
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg === "APPLE_SIGN_IN_CANCELLED") {
        // User dismissed the modal — not an error
        return false;
      }
      if (msg === "APPLE_NOT_AVAILABLE" || msg === "APPLE_SDK_UNAVAILABLE") {
        setError("auth.errors.appleNotAvailable");
      } else if (isProviderConflictError(err)) {
        setError("auth.errors.providerConflict");
      } else {
        setError(extractAuthError(err, "auth.errors.appleFailed"));
      }
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [setAuthFromResponse, jurisdictionId, identifyAfterSignIn, isGuest]);

  const clearError = useCallback(() => setError(null), []);

  return {
    isLoading,
    error,
    signInWithGoogle,
    signInWithApple,
    clearError,
  };
}

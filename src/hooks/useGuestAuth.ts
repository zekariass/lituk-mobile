import { useState, useCallback } from "react";
import { fetchJurisdictionLanguages } from "@/api";
import { createGuestUser } from "@/services/auth/authService";
import { tokenService } from "@/services/auth/tokenService";
import { sessionStorage } from "@/services/auth/sessionStorage";
import { useAuthStore } from "@/store/auth";
import {
  initializeRevenueCat,
  identifyUser as rcIdentifyUser,
  refreshCustomerInfo as rcRefreshCustomerInfo,
  isSDKAvailable,
  hasPremiumEntitlement,
} from "@/services/revenueCatService";
import { useSubscriptionStore } from "@/store/subscription";
import { attemptPendingMigration } from "@/services/auth/guestMigrationService";

export type GuestAuthStatus = "idle" | "loading" | "success" | "error";

interface UseGuestAuthReturn {
  status: GuestAuthStatus;
  error: string | null;
  createGuestSession: (jurisdictionId: number) => Promise<boolean>;
  retry: (jurisdictionId: number) => Promise<boolean>;
}

// ── Post-creation: RevenueCat + migration (fire-and-forget) ──────────

let _postCreationInProgress = false;

async function performPostGuestCreation(newUserId: string): Promise<void> {
  if (_postCreationInProgress) return;
  _postCreationInProgress = true;

  try {
    // RevenueCat: identify new guest user
    if (isSDKAvailable()) {
      try {
        await initializeRevenueCat();
        await rcIdentifyUser(newUserId);
        if (__DEV__)
          console.log("[GuestAuth] RevenueCat identified:", newUserId);
      } catch (err) {
        if (__DEV__)
          console.log("[GuestAuth] RevenueCat identify failed:", err);
      }

      // Read-only subscription check — do NOT call restorePurchases() automatically
      // as it sends the Apple receipt and can re-attach old transactions.
      try {
        const customerInfo = await rcRefreshCustomerInfo();
        const isPremium = hasPremiumEntitlement(customerInfo);
        useSubscriptionStore.getState().setPremiumState(isPremium, customerInfo);
        if (__DEV__) {
          console.log("[GuestAuth] Subscription check completed, isPremium:", isPremium);
          console.log("[GuestAuth] Active entitlements:", Object.keys(customerInfo.entitlements.active));
        }
      } catch (err) {
        if (__DEV__)
          console.log("[GuestAuth] Subscription check failed (non-blocking):", err);
      }
    }

    // Backend migration (only if pendingMigrationOldUserId exists)
    try {
      await attemptPendingMigration(newUserId);
    } catch (err) {
      if (__DEV__)
        console.log("[GuestAuth] Migration attempt failed (non-blocking):", err);
    }
  } finally {
    _postCreationInProgress = false;
  }
}

/**
 * Hook that orchestrates the first-time guest user creation flow:
 * 1. Fetch current jurisdiction languages from backend
 * 2. Create guest user with jurisdictionId + all languageIds
 * 3. Save tokens securely
 * 4. Save session metadata (userType, userId)
 * 5. Update auth store
 * 6. (Fire-and-forget) RevenueCat identify + silent restore + migration
 *
 * Returns success boolean so caller knows when to navigate.
 */
export function useGuestAuth(): UseGuestAuthReturn {
  const [status, setStatus] = useState<GuestAuthStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const setGuestSession = useAuthStore((state) => state.setGuestSession);

  const createGuestSession = useCallback(
    async (jurisdictionId: number): Promise<boolean> => {
      setStatus("loading");
      setError(null);

      try {
        // Step 1: Fetch current jurisdiction languages from backend
        const languages = await fetchJurisdictionLanguages(jurisdictionId);

        if (!languages || languages.length === 0) {
          setStatus("error");
          setError("noLanguagesAvailable");
          return false;
        }

        // Step 2: Extract all language IDs
        const languageIds = languages.map((lang) => lang.id);

        // Step 3: Create guest user
        const authResponse = await createGuestUser({
          jurisdictionId,
          languageIds,
        });

        // Step 4: Save tokens securely
        await tokenService.setAccessToken(authResponse.accessToken);
        await tokenService.setRefreshToken(authResponse.refreshToken);

        // Step 5: Save session metadata
        await sessionStorage.setSessionMetadata({
          userType: "guest",
          userId: authResponse.userId,
        });

        // Step 6: Update auth store
        setGuestSession(authResponse.userId);

        if (__DEV__)
          console.log("[GuestAuth] Guest created:", authResponse.userId);

        // Step 7: Post-creation — RevenueCat + migration (non-blocking)
        performPostGuestCreation(authResponse.userId).catch(() => {});

        setStatus("success");
        return true;
      } catch (err) {
        setStatus("error");
        setError("guestSessionFailed");
        return false;
      }
    },
    [setGuestSession],
  );

  const retry = useCallback(
    async (jurisdictionId: number): Promise<boolean> => {
      return createGuestSession(jurisdictionId);
    },
    [createGuestSession],
  );

  return { status, error, createGuestSession, retry };
}

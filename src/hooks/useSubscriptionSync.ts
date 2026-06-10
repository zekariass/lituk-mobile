import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import type { AppStateStatus } from "react-native";
import { useAuthStore } from "@/store/auth";
import { useSubscriptionStore } from "@/store/subscription";
import { useLanguageStore } from "@/store/language";
import {
  isSDKAvailable,
  refreshSubscriptionState,
  checkBackendSubscription,
} from "@/services/subscriptionService";

/**
 * Syncs subscription status on:
 * 1. App startup (after auth is ready)
 * 2. App returning to foreground
 *
 * Checks RevenueCat first; if RC reports no active entitlement,
 * falls back to the backend /users/me subscription field.
 * The user is only treated as unsubscribed when *both* sources
 * report no active subscription.
 */
export function useSubscriptionSync(): void {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userId = useAuthStore((s) => s.userId);
  const setPremiumState = useSubscriptionStore((s) => s.setPremiumState);
  const setBackendSubscription = useSubscriptionStore(
    (s) => s.setBackendSubscription,
  );
  const syncedRef = useRef(false);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  // Sync on startup once auth is ready
  useEffect(() => {
    if (!isAuthenticated || !userId) {
      syncedRef.current = false;
      return;
    }
    if (syncedRef.current) return;

    syncedRef.current = true;

    const syncSubscription = async () => {
      let rcPremium = false;

      // 1. Check RevenueCat (if SDK available)
      if (isSDKAvailable()) {
        try {
          const result = await refreshSubscriptionState(userId);
          rcPremium = result.isPremium;
          setPremiumState(rcPremium, result.customerInfo);
          if (__DEV__) {
            console.log("[SubscriptionSync] RC appUserID:", result.customerInfo.originalAppUserId);
            console.log("[SubscriptionSync] RC active entitlements:", Object.keys(result.customerInfo.entitlements.active));
            console.log("[SubscriptionSync] RC all entitlements:", Object.keys(result.customerInfo.entitlements.all));
            console.log("[SubscriptionSync] RC activeSubscriptions:", result.customerInfo.activeSubscriptions);
            console.log("[SubscriptionSync] rcPremium:", rcPremium);
          }
        } catch (err) {
          // Silent failure — don't block app startup
          if (__DEV__)
            console.log("[SubscriptionSync] RC refresh failed:", err);
        }
      }

      // 2. If RC is premium, no need to check backend
      if (!rcPremium) {
        // 3. Also skip if the store already reports premium
        //    (e.g. a parallel purchase just completed)
        if (!useSubscriptionStore.getState().isPremium) {
          // 4. Fall back to backend subscription check
          try {
            const backendSub = await checkBackendSubscription({ force: true });
            if (__DEV__) {
              console.log("[SubscriptionSync] Backend subscription:", JSON.stringify(backendSub));
              console.log("[SubscriptionSync] Final isPremium:", useSubscriptionStore.getState().isPremium);
            }
          } catch (err) {
            // Silent failure — fall back to RC result
            if (__DEV__)
              console.log("[SubscriptionSync] Backend check failed:", err);
          }
        }
      }

      if (__DEV__) {
        const finalState = useSubscriptionStore.getState();
        console.log("[SubscriptionSync] Final state — isPremium:", finalState.isPremium, "rcPremium:", finalState.rcPremium, "backendActive:", finalState.backendSubscriptionActive);
      }

      // 5. Clear stored language if subscription is active without translation
      const subState = useSubscriptionStore.getState();
      if (subState.isPremium && !subState.hasTranslation) {
        await useLanguageStore.getState().clearSelectedLanguage();
      }
    };

    syncSubscription();
  }, [isAuthenticated, userId, setPremiumState, setBackendSubscription]);

  // Sync when app comes to foreground
  useEffect(() => {
    if (!isAuthenticated || !userId) return;

    const handleAppState = (nextState: AppStateStatus) => {
      if (
        appStateRef.current.match(/inactive|background/) &&
        nextState === "active"
      ) {
        const syncOnForeground = async () => {
          let rcPremium = false;

          if (isSDKAvailable()) {
            try {
              const result = await refreshSubscriptionState(userId);
              rcPremium = result.isPremium;
              setPremiumState(rcPremium, result.customerInfo);
            } catch {
              // Silent failure on foreground refresh
            }
          }

          if (!rcPremium) {
            // Skip if the store already reports premium
            // (e.g. a purchase just completed before this listener fired)
            if (!useSubscriptionStore.getState().isPremium) {
              try {
                await checkBackendSubscription({ force: true });
              } catch {
                // Silent failure
              }
            }
          }

          // Clear stored language if subscription is active without translation
          const subState = useSubscriptionStore.getState();
          if (subState.isPremium && !subState.hasTranslation) {
            await useLanguageStore.getState().clearSelectedLanguage();
          }
        };

        syncOnForeground();
      }
      appStateRef.current = nextState;
    };

    const subscription = AppState.addEventListener("change", handleAppState);
    return () => subscription.remove();
  }, [isAuthenticated, userId, setPremiumState, setBackendSubscription]);
}

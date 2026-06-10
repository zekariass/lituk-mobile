import { useCallback, useRef } from "react";
import { Alert, AppState, Linking } from "react-native";
import type { AppStateStatus } from "react-native";
import { useTranslation } from "react-i18next";
import type { PurchasesPackage } from "react-native-purchases";
import { useSubscriptionStore } from "@/store/subscription";
import { useAuthStore } from "@/store/auth";
import { useLanguageStore } from "@/store/language";
import {
  resolveAuthCase,
  getCurrentUserId,
  executePurchase,
  executeRestore,
  refreshSubscriptionState,
  fetchManagementURL,
  loadOfferings,
  isSDKAvailable,
  RevenueCatError,
  RC_ERROR,
} from "@/services/subscriptionService";
import { getSubscriptionAccess } from "@/services/revenueCatService";

export type SubscriptionAction =
  | "purchase"
  | "restore"
  | "refresh"
  | "manage";

interface UseSubscriptionReturn {
  isPremium: boolean;
  hasTranslation: boolean;
  isLoading: boolean;
  error: string | null;

  /** Determine auth case and begin paywall flow. Returns userId if safe to proceed, or null. */
  resolveIdentityForPaywall: () => Promise<{
    case: "registered" | "guest" | "signedOutWithMetadata" | "noSession";
    userId: string | null;
  }>;

  /** Load RevenueCat offerings */
  fetchOfferings: () => ReturnType<typeof loadOfferings>;

  /** Execute purchase for a given package */
  purchase: (pkg: PurchasesPackage) => Promise<boolean>;

  /** Execute restore purchases */
  restore: () => Promise<boolean>;

  /** Refresh subscription state from RevenueCat */
  refresh: () => Promise<void>;

  /** Open store subscription management page */
  manageSubscription: () => Promise<void>;

  /** SDK available check */
  sdkAvailable: boolean;
}

export function useSubscription(): UseSubscriptionReturn {
  const { t } = useTranslation();
  const isPremium = useSubscriptionStore((s) => s.isPremium);
  const hasTranslation = useSubscriptionStore((s) => s.hasTranslation);
  const isLoading = useSubscriptionStore((s) => s.isLoading);
  const error = useSubscriptionStore((s) => s.error);
  const setPremiumState = useSubscriptionStore((s) => s.setPremiumState);
  const setLoading = useSubscriptionStore((s) => s.setLoading);
  const setError = useSubscriptionStore((s) => s.setError);

  const clearSelectedLanguage = useLanguageStore((s) => s.clearSelectedLanguage);

  const sdkAvailable = isSDKAvailable();

  const resolveIdentityForPaywall = useCallback(async () => {
    const authCase = await resolveAuthCase();
    const userId = getCurrentUserId();
    return { case: authCase, userId };
  }, []);

  const fetchOfferings = useCallback(async () => {
    const userId = getCurrentUserId();
    if (!userId) throw new RevenueCatError(RC_ERROR.NOT_CONFIGURED);

    const { ensureRevenueCatReady } = await import("@/services/subscriptionService");
    await ensureRevenueCatReady(userId);
    return loadOfferings();
  }, []);

  const purchase = useCallback(
    async (pkg: PurchasesPackage): Promise<boolean> => {
      const userId = getCurrentUserId();
      if (!userId) {
        setError(RC_ERROR.NOT_CONFIGURED);
        return false;
      }

      setLoading(true);
      setError(null);

      try {
        const { customerInfo, isPremium: premium } = await executePurchase(
          pkg,
          userId,
        );
        setPremiumState(premium, customerInfo);

        if (!premium) {
          setError(RC_ERROR.ENTITLEMENT_NOT_ACTIVE);
          return false;
        }

        const access = getSubscriptionAccess(customerInfo);
        if (access.hasBaseAccess && !access.hasTranslation) {
          await clearSelectedLanguage();
        }

        return true;
      } catch (err) {
        if (err instanceof RevenueCatError) {
          if (err.code === RC_ERROR.PURCHASE_CANCELLED) {
            setLoading(false);
            return false;
          }
          setError(err.code);
        } else {
          setError(RC_ERROR.PAYMENT_FAILED);
        }
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setLoading, setError, setPremiumState, clearSelectedLanguage],
  );

  const restore = useCallback(async (): Promise<boolean> => {
    const userId = getCurrentUserId();
    if (!userId) {
      setError(RC_ERROR.NOT_CONFIGURED);
      return false;
    }

    if (__DEV__) {
      console.log("[Subscription] Manual restorePurchases() triggered by user tap");
    }

    setLoading(true);
    setError(null);

    try {
      const { customerInfo, isPremium: premium } = await executeRestore(userId);
      setPremiumState(premium, customerInfo);

      if (!premium) {
        setError(RC_ERROR.RESTORE_NO_PURCHASES);
        return false;
      }

      const access = getSubscriptionAccess(customerInfo);
      if (access.hasBaseAccess && !access.hasTranslation) {
        await clearSelectedLanguage();
      }

      return true;
    } catch (err) {
      if (err instanceof RevenueCatError) {
        setError(err.code);
      } else {
        setError(RC_ERROR.RESTORE_FAILED);
      }
      return false;
    } finally {
      setLoading(false);
    }
  }, [setLoading, setError, setPremiumState, clearSelectedLanguage]);

  const refresh = useCallback(async (): Promise<void> => {
    const userId = getCurrentUserId();
    if (!userId) return;
    if (!sdkAvailable) return;

    try {
      const { customerInfo, isPremium: premium } =
        await refreshSubscriptionState(userId);
      setPremiumState(premium, customerInfo);
    } catch {
      // Silent failure on refresh — don't disrupt UX
    }
  }, [sdkAvailable, setPremiumState]);

  const manageSubscription = useCallback(async (): Promise<void> => {
    const userId = getCurrentUserId();
    if (!userId) {
      Alert.alert(
        t("subscriptions.signInRequiredTitle"),
        t("subscriptions.signInRequiredMessage"),
      );
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const url = await fetchManagementURL(userId);

      if (!url) {
        Alert.alert(
          t("subscriptions.manageTitle"),
          t("subscriptions.noManagementURL"),
        );
        return;
      }

      // Set up listener to refresh subscription when user returns from store
      const handleAppState = (nextState: AppStateStatus) => {
        if (nextState === "active") {
          subscription.remove();
          // Refresh subscription status after returning from management page
          refresh();
        }
      };
      const subscription = AppState.addEventListener("change", handleAppState);

      await Linking.openURL(url);
    } catch (err) {
      if (err instanceof RevenueCatError) {
        setError(err.code);
      }
      Alert.alert(
        t("subscriptions.manageTitle"),
        t("subscriptions.manageError"),
      );
    } finally {
      setLoading(false);
    }
  }, [t, setLoading, setError, refresh]);

  return {
    isPremium,
    hasTranslation,
    isLoading,
    error,
    resolveIdentityForPaywall,
    fetchOfferings,
    purchase,
    restore,
    refresh,
    manageSubscription,
    sdkAvailable,
  };
}

import { create } from "zustand";
import type { CustomerInfo } from "react-native-purchases";
import type { BackendSubscription } from "@/types/profile";
import { resolveRevenueCatAccess } from "@/services/revenueCatService";

interface SubscriptionState {
  /** Combined: rcPremium || backendSubscriptionActive */
  isPremium: boolean;
  /** Whether the user has the with_translation entitlement (includes translation access) */
  hasTranslation: boolean;
  /** Whether RevenueCat reports an active entitlement */
  rcPremium: boolean;
  /** Whether the backend /users/me subscription is active */
  backendSubscriptionActive: boolean;
  /** Whether the backend subscription check has completed at least once */
  backendSubscriptionChecked: boolean;
  /** Raw backend subscription data (if available) */
  backendSubscription: BackendSubscription | null;
  /** Latest CustomerInfo from RevenueCat (null if not loaded) */
  customerInfo: CustomerInfo | null;
  /** Loading state for subscription operations */
  isLoading: boolean;
  /** Latest error from subscription operations */
  error: string | null;
  /** Timestamp of last successful CustomerInfo refresh */
  lastUpdatedAt: number | null;

  // ── Actions ────────────────────────────────────────────────────────

  /** Set RevenueCat premium status and customer info after purchase/restore/refresh */
  setPremiumState: (rcPremium: boolean, customerInfo: CustomerInfo | null) => void;

  /** Set backend subscription result from /users/me */
  setBackendSubscription: (subscription: BackendSubscription | null) => void;

  /** Mark premium state as unknown (e.g. after logout) */
  markPremiumUnknown: () => void;

  /** Set loading state */
  setLoading: (loading: boolean) => void;

  /** Set error */
  setError: (error: string | null) => void;

  /** Full reset — for app data clear */
  reset: () => void;
}

const initialState = {
  isPremium: false,
  hasTranslation: false,
  rcPremium: false,
  backendSubscriptionActive: false,
  backendSubscriptionChecked: false,
  backendSubscription: null as BackendSubscription | null,
  customerInfo: null as CustomerInfo | null,
  isLoading: false,
  error: null as string | null,
  lastUpdatedAt: null as number | null,
};

export const useSubscriptionStore = create<SubscriptionState>()((set) => ({
  ...initialState,

  setPremiumState: (rcPremium, customerInfo) =>
    set((state) => {
      const resolved = resolveRevenueCatAccess(customerInfo);
      const backendHasTranslation =
        state.backendSubscriptionActive && state.backendSubscription?.withTranslation === true;
      return {
        rcPremium,
        customerInfo,
        isPremium: rcPremium || state.backendSubscriptionActive,
        hasTranslation: resolved.hasTranslation || backendHasTranslation,
        error: null,
        lastUpdatedAt: Date.now(),
      };
    }),

  setBackendSubscription: (subscription) =>
    set((state) => {
      // Only treat backend subscription as active on mobile if it was
      // purchased through Stripe (web).  Mobile-originated subscriptions
      // (revenuecat, app_store, google_play) must be verified through
      // RevenueCat directly — the user can tap "Restore Purchases" to
      // re-activate.  This prevents stale backend state from locking the
      // user into a premium view they cannot manage.
      const isStripeProvider =
        subscription?.provider?.toLowerCase() === "stripe";
      const active =
        subscription?.isActive === true && isStripeProvider;
      const backendHasTranslation = active && subscription?.withTranslation === true;
      return {
        backendSubscriptionActive: active,
        backendSubscriptionChecked: true,
        backendSubscription: subscription,
        isPremium: state.rcPremium || active,
        hasTranslation: state.hasTranslation || backendHasTranslation,
      };
    }),

  markPremiumUnknown: () =>
    set({
      isPremium: false,
      hasTranslation: false,
      rcPremium: false,
      backendSubscriptionActive: false,
      backendSubscriptionChecked: false,
      backendSubscription: null,
      customerInfo: null,
      error: null,
      lastUpdatedAt: null,
    }),

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error, isLoading: false }),

  reset: () => set(initialState),
}));

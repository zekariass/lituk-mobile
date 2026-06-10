import type { CustomerInfo, PurchasesPackage } from "react-native-purchases";
import {
  initializeRevenueCat,
  identifyUser,
  getOfferings,
  purchasePackage as rcPurchasePackage,
  restorePurchases as rcRestorePurchases,
  refreshCustomerInfo as rcRefreshCustomerInfo,
  getManagementURL as rcGetManagementURL,
  hasPremiumEntitlement,
  getSubscriptionAccess,
  isSDKAvailable,
  RevenueCatError,
  RC_ERROR,
} from "@/services/revenueCatService";
import { REVENUECAT_OFFERING_ID } from "@/constants";
import { useAuthStore } from "@/store/auth";
import { useSubscriptionStore } from "@/store/subscription";
import { sessionStorage } from "@/services/auth/sessionStorage";
import { fetchBackendSubscription } from "@/api/profile";
import type { BackendSubscription } from "@/types/profile";

// ── Auth state inspection ────────────────────────────────────────────

export type SubscriptionAuthCase =
  | "registered"
  | "guest"
  | "signedOutWithMetadata"
  | "noSession";

export async function resolveAuthCase(): Promise<SubscriptionAuthCase> {
  const { isAuthenticated, isGuest, userType, userId } =
    useAuthStore.getState();

  if (isAuthenticated && !isGuest) return "registered";
  if (isAuthenticated && isGuest) return "guest";

  // Not authenticated — check persisted metadata
  const metadata = await sessionStorage.getSessionMetadata();

  if (metadata && metadata.userType === "user" && metadata.userId) {
    return "signedOutWithMetadata";
  }

  if (metadata && metadata.userType === "guest" && metadata.userId) {
    // Guest metadata exists but not authenticated — treat as needing re-auth
    return "signedOutWithMetadata";
  }

  return "noSession";
}

export function getCurrentUserId(): string | null {
  return useAuthStore.getState().userId;
}

// ── Initialize & identify ────────────────────────────────────────────

export async function ensureRevenueCatReady(
  userId: string,
): Promise<CustomerInfo> {
  await initializeRevenueCat();
  const customerInfo = await identifyUser(userId);
  return customerInfo;
}

// ── Load offerings ───────────────────────────────────────────────────

export async function loadOfferings() {
  const offerings = await getOfferings();

  const offering =
    offerings.all[REVENUECAT_OFFERING_ID] ?? offerings.current;

  if (
    !offering ||
    !offering.availablePackages ||
    offering.availablePackages.length === 0
  ) {
    throw new RevenueCatError(RC_ERROR.NO_OFFERINGS);
  }

  return offerings;
}

// ── Purchase ─────────────────────────────────────────────────────────

export async function executePurchase(
  pkg: PurchasesPackage,
  userId: string,
): Promise<{ customerInfo: CustomerInfo; isPremium: boolean }> {
  // Ensure identified
  await ensureRevenueCatReady(userId);

  const customerInfo = await rcPurchasePackage(pkg);
  const isPremium = hasPremiumEntitlement(customerInfo);

  return { customerInfo, isPremium };
}

// ── Restore ──────────────────────────────────────────────────────────

export async function executeRestore(
  userId: string,
): Promise<{ customerInfo: CustomerInfo; isPremium: boolean }> {
  await ensureRevenueCatReady(userId);

  const customerInfo = await rcRestorePurchases();
  const isPremium = hasPremiumEntitlement(customerInfo);

  return { customerInfo, isPremium };
}

// ── Refresh ──────────────────────────────────────────────────────────

export async function refreshSubscriptionState(
  userId: string,
): Promise<{ customerInfo: CustomerInfo; isPremium: boolean }> {
  await ensureRevenueCatReady(userId);

  const customerInfo = await rcRefreshCustomerInfo();
  const isPremium = hasPremiumEntitlement(customerInfo);

  return { customerInfo, isPremium };
}

// ── Manage subscription ─────────────────────────────────────────────

export async function fetchManagementURL(
  userId: string,
): Promise<string | null> {
  await ensureRevenueCatReady(userId);
  return rcGetManagementURL();
}

// ── Backend subscription fallback ───────────────────────────────────

/**
 * Check the backend /users/me subscription status.
 * Updates the subscription store with the result.
 * If the store already has a checked backend subscription, reuses it
 * unless `force` is true.
 */
export async function checkBackendSubscription(
  options?: { force?: boolean },
): Promise<BackendSubscription | null> {
  const store = useSubscriptionStore.getState();

  if (store.backendSubscriptionChecked && !options?.force) {
    return store.backendSubscription;
  }

  const subscription = await fetchBackendSubscription();
  useSubscriptionStore.getState().setBackendSubscription(subscription);
  return subscription;
}

// ── Re-exports for convenience ───────────────────────────────────────

export {
  isSDKAvailable,
  hasPremiumEntitlement,
  getSubscriptionAccess,
  RevenueCatError,
  RC_ERROR,
};

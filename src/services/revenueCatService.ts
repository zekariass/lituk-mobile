import { Platform } from "react-native";
import type {
  CustomerInfo,
  PurchasesOfferings,
  PurchasesPackage,
} from "react-native-purchases";
import { ENV } from "@/config/env";
import {
  REVENUECAT_ENTITLEMENT_WITH_TRANSLATION,
  REVENUECAT_ENTITLEMENT_WITHOUT_TRANSLATION,
} from "@/constants";

// ── Error codes ──────────────────────────────────────────────────────

export const RC_ERROR = {
  SDK_UNAVAILABLE: "SUBSCRIPTION_SDK_UNAVAILABLE",
  PLATFORM_UNSUPPORTED: "SUBSCRIPTION_PLATFORM_UNSUPPORTED",
  NOT_CONFIGURED: "REVENUECAT_NOT_CONFIGURED",
  NO_OFFERINGS: "NO_OFFERINGS_AVAILABLE",
  PURCHASE_CANCELLED: "PURCHASE_CANCELLED",
  PAYMENT_FAILED: "PAYMENT_FAILED",
  NETWORK_ERROR: "NETWORK_ERROR",
  ENTITLEMENT_NOT_ACTIVE: "ENTITLEMENT_NOT_ACTIVE_AFTER_PURCHASE",
  GUEST_CREATION_FAILED: "GUEST_CREATION_FAILED",
  AUTH_FLOW_CANCELLED: "AUTH_FLOW_CANCELLED",
  RESTORE_NO_PURCHASES: "RESTORE_NO_PURCHASES_FOUND",
  RESTORE_FAILED: "RESTORE_FAILED",
  SIGN_IN_REQUIRED: "SIGN_IN_REQUIRED_FOR_REGISTERED_METADATA",
} as const;

export type RCErrorCode = (typeof RC_ERROR)[keyof typeof RC_ERROR];

// ── SDK availability check ───────────────────────────────────────────

let _sdkAvailable: boolean | null = null;

type PurchasesStatic = typeof import("react-native-purchases").default;

let _purchasesRef: PurchasesStatic | null = null;

function loadPurchases(): PurchasesStatic | null {
  if (_purchasesRef) return _purchasesRef;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require("react-native-purchases");
    const P: PurchasesStatic = mod.default ?? mod;
    if (P && typeof P.configure === "function") {
      _purchasesRef = P;
      return P;
    }
    return null;
  } catch {
    return null;
  }
}

export function isSDKAvailable(): boolean {
  if (_sdkAvailable !== null) return _sdkAvailable;
  _sdkAvailable = loadPurchases() !== null;
  return _sdkAvailable;
}

function getPurchases(): PurchasesStatic {
  const P = loadPurchases();
  if (!P) throw new RevenueCatError(RC_ERROR.SDK_UNAVAILABLE);
  return P;
}

// ── Custom error ─────────────────────────────────────────────────────

export class RevenueCatError extends Error {
  code: RCErrorCode;
  constructor(code: RCErrorCode, message?: string) {
    super(message ?? code);
    this.name = "RevenueCatError";
    this.code = code;
  }
}

// ── Platform API key ─────────────────────────────────────────────────

function getApiKey(): string {
  if (Platform.OS === "ios") return ENV.REVENUECAT_IOS_API_KEY;
  if (Platform.OS === "android") return ENV.REVENUECAT_ANDROID_API_KEY;
  throw new RevenueCatError(RC_ERROR.PLATFORM_UNSUPPORTED);
}

// ── Initialization ───────────────────────────────────────────────────

let _initialized = false;

export async function initializeRevenueCat(): Promise<void> {
  if (_initialized) return;

  const apiKey = getApiKey();
  if (!apiKey) {
    throw new RevenueCatError(RC_ERROR.NOT_CONFIGURED);
  }

  const Purchases = getPurchases();
  Purchases.configure({ apiKey });
  _initialized = true;
}

export function isInitialized(): boolean {
  return _initialized;
}

// ── Identity ─────────────────────────────────────────────────────────

export async function identifyUser(userId: string): Promise<CustomerInfo> {
  await ensureInitialized();
  const Purchases = getPurchases();
  try {
    const { customerInfo } = await Purchases.logIn(userId);
    return customerInfo;
  } catch (error: unknown) {
    throw new RevenueCatError(RC_ERROR.NOT_CONFIGURED, getErrorMessage(error));
  }
}

export async function logOutUser(): Promise<void> {
  await ensureInitialized();
  const Purchases = getPurchases();
  await Purchases.logOut();
}

// ── Offerings ────────────────────────────────────────────────────────

export async function getOfferings(): Promise<PurchasesOfferings> {
  await ensureInitialized();
  const Purchases = getPurchases();
  try {
    const offerings = await Purchases.getOfferings();
    return offerings;
  } catch (error: unknown) {
    throw new RevenueCatError(RC_ERROR.NO_OFFERINGS, getErrorMessage(error));
  }
}

// ── Purchase ─────────────────────────────────────────────────────────

export async function purchasePackage(
  pkg: PurchasesPackage,
): Promise<CustomerInfo> {
  await ensureInitialized();
  const Purchases = getPurchases();
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return customerInfo;
  } catch (error: unknown) {
    if (isPurchaseCancelledError(error)) {
      throw new RevenueCatError(RC_ERROR.PURCHASE_CANCELLED);
    }
    throw new RevenueCatError(RC_ERROR.PAYMENT_FAILED, getErrorMessage(error));
  }
}

// ── Restore ──────────────────────────────────────────────────────────

export async function restorePurchases(): Promise<CustomerInfo> {
  await ensureInitialized();
  const Purchases = getPurchases();
  try {
    const customerInfo = await Purchases.restorePurchases();
    return customerInfo;
  } catch (error: unknown) {
    throw new RevenueCatError(RC_ERROR.RESTORE_FAILED, getErrorMessage(error));
  }
}

// ── Customer info ────────────────────────────────────────────────────

export async function refreshCustomerInfo(): Promise<CustomerInfo> {
  await ensureInitialized();
  const Purchases = getPurchases();
  const customerInfo = await Purchases.getCustomerInfo();
  return customerInfo;
}

// ── Management URL ──────────────────────────────────────────────────

export async function getManagementURL(): Promise<string | null> {
  await ensureInitialized();
  const Purchases = getPurchases();
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return customerInfo.managementURL;
  } catch (error: unknown) {
    throw new RevenueCatError(RC_ERROR.NOT_CONFIGURED, getErrorMessage(error));
  }
}

// ── Centralized access resolver ─────────────────────────────────────

export type AccessLevel = "with_translation" | "without_translation" | "none";

export interface ResolvedAccess {
  isPremium: boolean;
  hasTranslation: boolean;
  accessLevel: AccessLevel;
  activeEntitlementId: string | null;
  activeProductId: string | null;
  reason: string;
}

/**
 * Resolves the user's subscription access from RevenueCat CustomerInfo.
 *
 * Handles the iOS edge-case where both entitlements may be active
 * simultaneously (due to StoreKit 2 receipt sync). When both are active,
 * the entitlement with the most recent `latestPurchaseDate` wins.
 * If dates are missing or equal, falls back to `without_translation`
 * to avoid accidentally granting translation access.
 */
export function resolveRevenueCatAccess(
  customerInfo?: CustomerInfo | null,
): ResolvedAccess {
  if (!customerInfo) {
    return {
      isPremium: false,
      hasTranslation: false,
      accessLevel: "none",
      activeEntitlementId: null,
      activeProductId: null,
      reason: "no_customer_info",
    };
  }

  if (__DEV__) {
    console.log("[RC Resolver] Looking for entitlements:", {
      withTranslation: REVENUECAT_ENTITLEMENT_WITH_TRANSLATION,
      withoutTranslation: REVENUECAT_ENTITLEMENT_WITHOUT_TRANSLATION,
      activeEntitlements: Object.keys(customerInfo.entitlements.active),
      allEntitlements: Object.keys(customerInfo.entitlements.all),
      appUserID: customerInfo.originalAppUserId,
      activeSubscriptions: customerInfo.activeSubscriptions,
    });
  }

  const withTransEnt =
    customerInfo.entitlements.active[REVENUECAT_ENTITLEMENT_WITH_TRANSLATION];
  const withoutTransEnt =
    customerInfo.entitlements.active[REVENUECAT_ENTITLEMENT_WITHOUT_TRANSLATION];

  if (__DEV__ && withTransEnt) {
    console.log("[RC Resolver] with_translation entitlement details:", {
      productIdentifier: withTransEnt.productIdentifier,
      latestPurchaseDate: withTransEnt.latestPurchaseDate,
      expirationDate: withTransEnt.expirationDate,
    });
  }

  if (__DEV__ && withoutTransEnt) {
    console.log("[RC Resolver] without_translation entitlement details:", {
      productIdentifier: withoutTransEnt.productIdentifier,
      latestPurchaseDate: withoutTransEnt.latestPurchaseDate,
      expirationDate: withoutTransEnt.expirationDate,
    });
  }

  const hasWithTranslation = !!withTransEnt;
  const hasWithoutTranslation = !!withoutTransEnt;

  // Case 1: Neither entitlement is active
  if (!hasWithTranslation && !hasWithoutTranslation) {
    return {
      isPremium: false,
      hasTranslation: false,
      accessLevel: "none",
      activeEntitlementId: null,
      activeProductId: null,
      reason: "no_active_entitlement",
    };
  }

  // Case 2: Only with_translation is active
  if (hasWithTranslation && !hasWithoutTranslation) {
    return {
      isPremium: true,
      hasTranslation: true,
      accessLevel: "with_translation",
      activeEntitlementId: REVENUECAT_ENTITLEMENT_WITH_TRANSLATION,
      activeProductId: withTransEnt.productIdentifier ?? null,
      reason: "only_with_translation_active",
    };
  }

  // Case 3: Only without_translation is active
  if (!hasWithTranslation && hasWithoutTranslation) {
    return {
      isPremium: true,
      hasTranslation: false,
      accessLevel: "without_translation",
      activeEntitlementId: REVENUECAT_ENTITLEMENT_WITHOUT_TRANSLATION,
      activeProductId: withoutTransEnt.productIdentifier ?? null,
      reason: "only_without_translation_active",
    };
  }

  // Case 4: Both entitlements are active — disambiguate by latestPurchaseDate
  const withTransDate = withTransEnt.latestPurchaseDate
    ? new Date(withTransEnt.latestPurchaseDate).getTime()
    : 0;
  const withoutTransDate = withoutTransEnt.latestPurchaseDate
    ? new Date(withoutTransEnt.latestPurchaseDate).getTime()
    : 0;

  if (__DEV__) {
    console.warn(
      `[RC Resolver] Both entitlements active on ${Platform.OS}!`,
      `with_translation purchaseDate: ${withTransEnt.latestPurchaseDate}, productIdentifier: ${withTransEnt.productIdentifier}`,
      `without_translation purchaseDate: ${withoutTransEnt.latestPurchaseDate}, productIdentifier: ${withoutTransEnt.productIdentifier}`,
    );
  }

  // If with_translation was purchased strictly more recently, grant translation
  if (withTransDate > 0 && withTransDate > withoutTransDate) {
    return {
      isPremium: true,
      hasTranslation: true,
      accessLevel: "with_translation",
      activeEntitlementId: REVENUECAT_ENTITLEMENT_WITH_TRANSLATION,
      activeProductId: withTransEnt.productIdentifier ?? null,
      reason: "both_active_with_translation_newer",
    };
  }

  // If without_translation was purchased more recently, or dates equal/missing
  // → safe fallback: do NOT grant translation access
  const reason =
    withoutTransDate > withTransDate
      ? "both_active_without_translation_newer"
      : "both_active_dates_equal_or_missing_fallback_without";

  return {
    isPremium: true,
    hasTranslation: false,
    accessLevel: "without_translation",
    activeEntitlementId: REVENUECAT_ENTITLEMENT_WITHOUT_TRANSLATION,
    activeProductId: withoutTransEnt.productIdentifier ?? null,
    reason,
  };
}

// ── Legacy access helpers (use resolveRevenueCatAccess for new code) ─

export interface SubscriptionAccess {
  hasBaseAccess: boolean;
  hasTranslation: boolean;
  hasWithTranslation: boolean;
  hasWithoutTranslation: boolean;
}

export function getSubscriptionAccess(
  customerInfo?: CustomerInfo | null,
): SubscriptionAccess {
  const resolved = resolveRevenueCatAccess(customerInfo);
  return {
    hasBaseAccess: resolved.isPremium,
    hasTranslation: resolved.hasTranslation,
    hasWithTranslation:
      !!customerInfo?.entitlements.active[REVENUECAT_ENTITLEMENT_WITH_TRANSLATION],
    hasWithoutTranslation:
      !!customerInfo?.entitlements.active[REVENUECAT_ENTITLEMENT_WITHOUT_TRANSLATION],
  };
}

export function hasPremiumEntitlement(customerInfo?: CustomerInfo | null): boolean {
  return resolveRevenueCatAccess(customerInfo).isPremium;
}

// ── Helpers ──────────────────────────────────────────────────────────

async function ensureInitialized(): Promise<void> {
  if (!_initialized) {
    await initializeRevenueCat();
  }
}

function isPurchaseCancelledError(error: unknown): boolean {
  if (error && typeof error === "object" && "userCancelled" in error) {
    return (error as { userCancelled: boolean }).userCancelled === true;
  }
  return false;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "An unknown error occurred";
}

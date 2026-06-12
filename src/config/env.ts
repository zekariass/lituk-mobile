export const ENV = {
  API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:8085/api",
  ASSETS_BASE_URL: process.env.EXPO_PUBLIC_ASSETS_BASE_URL ?? "https://pub-43ad180d56534021a128961bc3812097.r2.dev",
  APP_ENV: process.env.EXPO_PUBLIC_APP_ENV ?? "development",

  // ── Google Sign-In ───────────────────────────────────────────────────
  GOOGLE_WEB_CLIENT_ID: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? "",
  GOOGLE_IOS_CLIENT_ID: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? "",
  GOOGLE_ANDROID_CLIENT_ID: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? "",

  // ── Apple Sign-In ────────────────────────────────────────────────────
  // Apple Sign-In uses native capabilities via expo-apple-authentication;
  // no client-side service ID is required for the standard flow.
  APPLE_SERVICE_ID: process.env.EXPO_PUBLIC_APPLE_SERVICE_ID ?? "",

  // ── RevenueCat ─────────────────────────────────────────────────────
  REVENUECAT_IOS_API_KEY: process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY ?? "",
  REVENUECAT_ANDROID_API_KEY: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY ?? "",

  // ── RevenueCat Entitlements & Offerings ────────────────────────────
  REVENUECAT_ENTITLEMENT_WITH_TRANSLATION: process.env.EXPO_PUBLIC_REVENUECAT_ENTITLEMENT_WITH_TRANSLATION ?? "with_translation",
  REVENUECAT_ENTITLEMENT_WITHOUT_TRANSLATION: process.env.EXPO_PUBLIC_REVENUECAT_ENTITLEMENT_WITHOUT_TRANSLATION ?? "without_translation",
  REVENUECAT_OFFERING_ID: process.env.EXPO_PUBLIC_REVENUECAT_OFFERING_ID ?? "default",
  REVENUECAT_PACKAGES_WITH_TRANSLATION: process.env.EXPO_PUBLIC_REVENUECAT_PACKAGES_WITH_TRANSLATION ?? "",
  REVENUECAT_PACKAGES_WITHOUT_TRANSLATION: process.env.EXPO_PUBLIC_REVENUECAT_PACKAGES_WITHOUT_TRANSLATION ?? "",

  // ── Sentry ───────────────────────────────────────────────────────
  SENTRY_DSN: process.env.EXPO_PUBLIC_SENTRY_DSN ?? "",

  // ── Store Review ─────────────────────────────────────────────────
  IOS_APP_ID: process.env.EXPO_PUBLIC_IOS_APP_ID ?? "",
  ANDROID_PACKAGE_NAME: process.env.EXPO_PUBLIC_ANDROID_PACKAGE_NAME ?? "",
} as const;

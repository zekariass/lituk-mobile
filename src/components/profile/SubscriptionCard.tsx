import { useMemo } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { brandColors } from "@/config";
import { useSubscriptionStore } from "@/store/subscription";
import { resolveRevenueCatAccess } from "@/services/revenueCatService";

interface SubscriptionCardProps {
  onViewPricing: () => void;
  onManageSubscription: () => void;
  onRestore: () => void;
  isManaging: boolean;
  isRestoring: boolean;
}

/** Derived plan details shown to the user. */
interface PlanDetails {
  planLabel: string;
  dateLabel: string | null;
  dateValue: string | null;
  isExpired: boolean;
}

function formatDate(dateStr: string | undefined | null): string | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
}

function isDatePast(dateStr: string | undefined | null): boolean {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return false;
  return d.getTime() < Date.now();
}

export function SubscriptionCard({
  onViewPricing,
  onManageSubscription,
  onRestore,
  isManaging,
  isRestoring,
}: SubscriptionCardProps) {
  const { t } = useTranslation();
  const isPremium = useSubscriptionStore((s) => s.isPremium);
  const rcPremium = useSubscriptionStore((s) => s.rcPremium);
  const customerInfo = useSubscriptionStore((s) => s.customerInfo);
  const backendSubscriptionActive = useSubscriptionStore((s) => s.backendSubscriptionActive);
  const backendSubscription = useSubscriptionStore((s) => s.backendSubscription);

  const planDetails: PlanDetails | null = useMemo(() => {
    // ── RevenueCat entitlement ──────────────────────────────────────
    if (rcPremium && customerInfo) {
      const resolved = resolveRevenueCatAccess(customerInfo);

      const planLabel = resolved.hasTranslation
        ? t("profile.subscription.planTranslation")
        : t("profile.subscription.planBasic");

      // Get the winning entitlement info for date display
      const activeEntitlement = resolved.activeEntitlementId
        ? customerInfo.entitlements.active[resolved.activeEntitlementId]
        : null;

      if (!activeEntitlement) {
        return { planLabel, dateLabel: null, dateValue: null, isExpired: false };
      }

      const expirationDate = activeEntitlement.expirationDate;
      const expired = isDatePast(expirationDate);
      const willRenew = activeEntitlement.willRenew;

      let dateLabel: string | null = null;
      let dateValue: string | null = null;

      if (expired) {
        dateLabel = t("profile.subscription.expired");
        dateValue = formatDate(expirationDate);
      } else if (expirationDate) {
        dateLabel = willRenew
          ? t("profile.subscription.renewsOn")
          : t("profile.subscription.accessEndsOn");
        dateValue = formatDate(expirationDate);
      }

      return { planLabel, dateLabel, dateValue, isExpired: expired };
    }

    // ── Backend entitlement ─────────────────────────────────────────
    if (backendSubscriptionActive && backendSubscription) {
      const hasTranslation = backendSubscription.withTranslation === true;
      const planLabel = hasTranslation
        ? t("profile.subscription.planTranslation")
        : t("profile.subscription.planBasic");

      const endDateStr = backendSubscription.expiresAt ?? backendSubscription.currentPeriodEnd;
      const expired = isDatePast(endDateStr);

      let dateLabel: string | null = null;
      let dateValue: string | null = null;

      if (expired) {
        dateLabel = t("profile.subscription.expired");
        dateValue = formatDate(endDateStr);
      } else if (endDateStr) {
        dateLabel = backendSubscription.autoRenew
          ? t("profile.subscription.renewsOn")
          : t("profile.subscription.accessEndsOn");
        dateValue = formatDate(endDateStr);
      }

      return { planLabel, dateLabel, dateValue, isExpired: expired };
    }

    return null;
  }, [rcPremium, customerInfo, backendSubscriptionActive, backendSubscription, t]);

  if (isPremium) {
    return (
      <View className="mx-5 mt-4 rounded-2xl border border-emerald-200 bg-emerald-100 p-5 dark:border-emerald-800 dark:bg-emerald-900/30">
        <View className="flex-row items-center">
          <MaterialCommunityIcons name="crown" size={22} color={brandColors.primary} />
          <Text className="ml-2 text-base font-bold text-gray-900 dark:text-white">
            {t("profile.subscription.title")}
          </Text>
        </View>
        <View className="mt-3 flex-row items-center">
          <MaterialCommunityIcons name="check-circle" size={18} color="#10B981" />
          <Text className="ml-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">
            {t("subscriptions.premiumActive")}
          </Text>
        </View>

        {planDetails && (
          <View className="mt-3 rounded-lg bg-white/60 p-3 dark:bg-slate-800/60">
            {/* Current Plan */}
            <View className="flex-row items-center">
              <MaterialCommunityIcons name="tag-outline" size={16} color="#6B7280" />
              <Text className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                {t("profile.subscription.currentPlan")}:
              </Text>
              <Text className="ml-1 text-xs font-semibold text-gray-800 dark:text-gray-200">
                {planDetails.planLabel}
              </Text>
            </View>

            {/* Date info */}
            {planDetails.dateLabel && planDetails.dateValue && (
              <View className="mt-2 flex-row items-center">
                <MaterialCommunityIcons
                  name={planDetails.isExpired ? "alert-circle-outline" : "calendar-clock-outline"}
                  size={16}
                  color={planDetails.isExpired ? "#EF4444" : "#6B7280"}
                />
                <Text
                  className={`ml-2 text-xs ${
                    planDetails.isExpired
                      ? "text-red-500 dark:text-red-400"
                      : "text-gray-500 dark:text-gray-400"
                  }`}
                >
                  {planDetails.dateLabel}:
                </Text>
                <Text
                  className={`ml-1 text-xs font-semibold ${
                    planDetails.isExpired
                      ? "text-red-600 dark:text-red-300"
                      : "text-gray-800 dark:text-gray-200"
                  }`}
                >
                  {planDetails.dateValue}
                </Text>
              </View>
            )}

            {/* Expired message */}
            {planDetails.isExpired && (
              <Text className="mt-2 text-xs text-red-500 dark:text-red-400">
                {t("profile.subscription.expiredMessage")}
              </Text>
            )}
          </View>
        )}

        {/* Subscribe Again — shown when expired */}
        {planDetails?.isExpired ? (
          <TouchableOpacity
            onPress={onViewPricing}
            className="mt-4 flex-row items-center justify-center rounded-xl py-3"
            style={{ backgroundColor: brandColors.primary }}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="cart-outline" size={18} color="#FFFFFF" />
            <Text className="ml-2 text-sm font-semibold text-white">
              {t("profile.subscription.subscribeAgain")}
            </Text>
          </TouchableOpacity>
        ) : (
          /* Manage Subscription — shown when active */
          <TouchableOpacity
            onPress={onManageSubscription}
            disabled={isManaging}
            className="mt-4 flex-row items-center justify-center rounded-xl py-3"
            style={{ backgroundColor: brandColors.primary }}
            activeOpacity={0.8}
          >
            {isManaging ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <MaterialCommunityIcons name="cog-outline" size={18} color="#FFFFFF" />
                <Text className="ml-2 text-sm font-semibold text-white">
                  {t("subscriptions.manageSubscription")}
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <View className="mx-5 mt-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
      {/* Header */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <MaterialCommunityIcons
            name="credit-card-outline"
            size={20}
            color={brandColors.primary}
          />
          <Text className="ml-2 text-base font-bold text-gray-900 dark:text-white">
            {t("profile.subscription.title")}
          </Text>
        </View>
      </View>

      {/* No subscription body */}
      <View className="mt-4 items-center py-4">
        <MaterialCommunityIcons
          name="credit-card-outline"
          size={40}
          color="#94A3B8"
        />
        <Text className="mt-2 text-sm font-medium text-gray-500 dark:text-gray-400">
          {t("profile.subscription.noSubscription")}
        </Text>
        <Text className="mt-1 text-center text-xs text-gray-400 dark:text-gray-500">
          {t("profile.subscription.subscribeMessage")}
        </Text>
        <TouchableOpacity
          onPress={onViewPricing}
          className="mt-4 rounded-xl px-6 py-2.5"
          style={{ backgroundColor: brandColors.primary }}
          activeOpacity={0.8}
        >
          <Text className="text-sm font-semibold text-white">
            {t("profile.subscription.viewPricing")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Restore Purchases */}
      <TouchableOpacity
        onPress={onRestore}
        disabled={isRestoring}
        className="mt-2 flex-row items-center justify-center py-3 border border-yellow-500/50 dark:border-yellow-500/20 bg-yellow-500/20 dark:bg-yellow-500/20 rounded-xl"
        activeOpacity={0.7}
      >
        {isRestoring ? (
          <ActivityIndicator size="small" color={brandColors.primary} />
        ) : (
          // <Text className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
          //   {t("subscriptions.restore")}
          // </Text>

          <Text className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
            👉 {t("subscriptions.restore")}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

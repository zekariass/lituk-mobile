import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AppScreen, AppHeader } from "@/components/common";
import {
  IdentityCard,
  SubscriptionCard,
  JurisdictionsCard,
  LanguagesCard,
  LogoutModal,
  DeleteAccountModal,
  AddLanguageModal,
  PreferencesCard,
  ChangePasswordCard,
  GuestUpgradeCard,
} from "@/components/profile";
import { useAuthStore } from "@/store/auth";
import { tokenService } from "@/services/auth/tokenService";
import { sessionStorage } from "@/services/auth/sessionStorage";
import { useUserStore } from "@/store/user";
import { useJurisdictionLanguageStore } from "@/store/jurisdiction-language";
import { useUserLanguageStore } from "@/store/user-language";
import { useProfileData } from "@/hooks/useProfileData";
import { useLogout } from "@/hooks/useLogout";
import { useSubscription } from "@/hooks/useSubscription";
import { resolveAuthCase } from "@/services/subscriptionService";
import { bulkAddUserLanguages, deleteUserLanguage, deleteAccount } from "@/api/profile";
import { brandColors, queryClient } from "@/config";
import { QUERY_KEYS } from "@/constants";
import { appStorage } from "@/utils/appStorage";
import type { ProfileStackParamList } from "@/navigation/ProfileStackNavigator";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";

type ProfileNav = NativeStackNavigationProp<ProfileStackParamList>;

export function ProfileScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<ProfileNav>();

  // Auth
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isGuest = useAuthStore((s) => s.isGuest);
  const authProvider = useAuthStore((s) => s.authProvider);

  // Logout hook for registered users
  const { isLoading: logoutLoading, logout } = useLogout();

  // Profile data
  const { user, isLoading: profileLoading, refreshUser } = useProfileData();

  // Jurisdiction store (for profile jurisdiction list)
  const {
    jurisdictions,
    fetchJurisdictions,
    isLoading: jurisdictionsLoading,
  } = useUserStore();

  // Jurisdiction languages (for add language dialog)
  const {
    languages: jurisdictionLanguages,
    fetchJurisdictionLanguages,
    isLoading: jurisdictionLanguagesLoading,
  } = useJurisdictionLanguageStore();

  // User language store
  const { isLoading: languagesLoading, setLoading, setError } =
    useUserLanguageStore();

  // Subscription
  const { restore, manageSubscription, sdkAvailable } = useSubscription();
  const [isManaging, setIsManaging] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  // Local state
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showDeleteAccountDialog, setShowDeleteAccountDialog] = useState(false);
  const [showAddLanguageDialog, setShowAddLanguageDialog] = useState(false);
  const [isAddingLanguage, setIsAddingLanguage] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [selectedLanguageIds, setSelectedLanguageIds] = useState<number[]>([]);

  // Auth guard — signed-out registered user → redirect to sign-in
  useEffect(() => {
    if (!isAuthenticated) {
      navigation.getParent()?.navigate("Home", {
        screen: "SignInScreen",
      });
    }
  }, [isAuthenticated, navigation]);

  // Load data on mount and when auth changes (e.g. after sign-in/upgrade)
  useEffect(() => {
    if (isAuthenticated) {
      fetchJurisdictions();
    }
  }, [isAuthenticated, isGuest, fetchJurisdictions]);

  useEffect(() => {
    if (user?.activeJurisdictionId) {
      fetchJurisdictionLanguages(user.activeJurisdictionId);
    }
  }, [user?.activeJurisdictionId, fetchJurisdictionLanguages]);

  // Derived values
  const availableLanguages = jurisdictionLanguages.filter(
    (jLang) =>
      !user?.userLanguages?.some((uLang) => uLang.language.id === jLang.id),
  );

  // Handlers
  const handleLogout = useCallback(async () => {
    setShowLogoutDialog(false);
    await logout();
  }, [logout]);

  const handleUpgradeAccount = useCallback(() => {
    navigation.getParent()?.navigate("Home", {
      screen: "AccountUpgradeScreen",
    });
  }, [navigation]);

  const handleAddLanguage = useCallback(async () => {
    if (selectedLanguageIds.length === 0 || !user?.activeJurisdictionId) return;
    setIsAddingLanguage(true);
    setLoading(true);
    try {
      await bulkAddUserLanguages({
        jurisdictionId: user.activeJurisdictionId,
        languageIds: selectedLanguageIds,
      });
      await refreshUser();
      if (user.activeJurisdictionId) {
        await fetchJurisdictionLanguages(user.activeJurisdictionId);
      }
      // Invalidate language caches so LanguageSwitcher picks up changes
      await appStorage.removeItem(appStorage.KEYS.CACHED_LANGUAGES);
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.USER_LANGUAGES] });
      setShowAddLanguageDialog(false);
      setSelectedLanguageIds([]);
    } catch (e: unknown) {
      const message =
        e instanceof Error ? e.message : t("profile.addLanguagesError");
      setError(message);
      Alert.alert(t("profile.common.error"), message);
    } finally {
      setLoading(false);
      setIsAddingLanguage(false);
    }
  }, [
    selectedLanguageIds,
    user?.activeJurisdictionId,
    refreshUser,
    fetchJurisdictionLanguages,
    setLoading,
    setError,
    t,
  ]);

  const toggleLanguageSelection = useCallback((id: number) => {
    setSelectedLanguageIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }, []);

  const handleDeleteLanguage = useCallback(
    async (languageId: number) => {
      setLoading(true);
      try {
        await deleteUserLanguage(languageId);
        await refreshUser();
        if (user?.activeJurisdictionId) {
          await fetchJurisdictionLanguages(user.activeJurisdictionId);
        }
        // Invalidate language caches so LanguageSwitcher picks up changes
        await appStorage.removeItem(appStorage.KEYS.CACHED_LANGUAGES);
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.USER_LANGUAGES] });
      } catch (e: unknown) {
        const message =
          e instanceof Error ? e.message : t("profile.deleteLanguageError");
        setError(message);
        Alert.alert(t("profile.common.error"), message);
      } finally {
        setLoading(false);
      }
    },
    [refreshUser, user?.activeJurisdictionId, fetchJurisdictionLanguages, setLoading, setError, t],
  );

  const handleManageSubscription = useCallback(async () => {
    if (!sdkAvailable) {
      Alert.alert(
        t("subscriptions.sdkUnavailable"),
        t("subscriptions.requiresBuild"),
      );
      return;
    }
    setIsManaging(true);
    await manageSubscription();
    setIsManaging(false);
  }, [sdkAvailable, manageSubscription, t]);

  const handleRestorePurchases = useCallback(async () => {
    if (!sdkAvailable) {
      Alert.alert(
        t("subscriptions.sdkUnavailable"),
        t("subscriptions.requiresBuild"),
      );
      return;
    }

    const authCase = await resolveAuthCase();
    if (authCase === "signedOutWithMetadata" || authCase === "noSession") {
      Alert.alert(
        t("subscriptions.signInRequiredTitle"),
        t("subscriptions.signInRequiredMessage"),
      );
      return;
    }

    setIsRestoring(true);
    const success = await restore();
    setIsRestoring(false);

    if (success) {
      Alert.alert(t("common.success"), t("subscriptions.premiumActive"));
    } else {
      Alert.alert(t("subscriptions.noActivePurchases"));
    }
  }, [sdkAvailable, restore, t]);

  const handleManageJurisdictions = useCallback(() => {
    navigation.navigate("ManageJurisdictions");
  }, [navigation]);

  const handleViewPricing = useCallback(() => {
    navigation.getParent()?.navigate("Home", {
      screen: "PaywallScreen",
    });
  }, [navigation]);

  const handleOpenSettings = useCallback(() => {
    navigation.getParent()?.navigate("Settings");
  }, [navigation]);

  const handleChangePassword = useCallback(() => {
    navigation.navigate("ChangePassword");
  }, [navigation]);

  const handleDeleteAccount = useCallback(async () => {
    setShowDeleteAccountDialog(false);
    setIsDeletingAccount(true);
    try {
      await deleteAccount();

      if (isGuest) {
        // Capture old guest userId for migration before clearing state
        const { userId } = useAuthStore.getState();
        if (userId) {
          await appStorage.setItem(appStorage.KEYS.PENDING_MIGRATION_OLD_USER_ID, userId);
        }
        // Clear auth state — useJurisdictionFlow will auto-create a new guest
        await useAuthStore.getState().markNeedsGuestRecreate();
        // Navigate to home where new guest will be created
        navigation.getParent()?.navigate("Home", {
          screen: "HomeMain",
        });
        Alert.alert(
          t("profile.deleteAccount.successTitleGuest"),
          t("profile.deleteAccount.successMessageGuest"),
        );
      } else {
        // Registered user: clear all local data
        await tokenService.clearTokens();
        await sessionStorage.clearSessionMetadata();
        // Navigate to sign-in
        navigation.getParent()?.navigate("Home", {
          screen: "SignInScreen",
        });
        Alert.alert(
          t("profile.deleteAccount.successTitle"),
          t("profile.deleteAccount.successMessage"),
        );
      }
    } catch (e: unknown) {
      const message =
        e instanceof Error ? e.message : t("profile.deleteAccount.error");
      Alert.alert(t("profile.common.error"), message);
    } finally {
      setIsDeletingAccount(false);
    }
  }, [navigation, t, isGuest]);

  if (!isAuthenticated) return null;

  if (profileLoading) {
    return (
      <AppScreen>
        <AppHeader title={t("profile.title")} />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={brandColors.primary} />
        </View>
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <AppHeader title={t("profile.title")} />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Identity Card */}
        <IdentityCard
          fullName={user?.fullName ?? null}
          email={user?.email ?? ""}
          emailVerified={user?.emailVerified ?? false}
          createdAt={user?.createdAt}
          isGuest={user?.guest ?? true}
        />

        {/* Guest upgrade card — only for guest users */}
        {isGuest && (
          <GuestUpgradeCard onUpgrade={handleUpgradeAccount} />
        )}

        {/* Subscription */}
        <SubscriptionCard
          onViewPricing={handleViewPricing}
          onManageSubscription={handleManageSubscription}
          onRestore={handleRestorePurchases}
          isManaging={isManaging}
          isRestoring={isRestoring}
        />

        {/* Languages */}
        <LanguagesCard
          languages={user?.userLanguages ?? []}
          isLoading={languagesLoading}
          hasActiveJurisdiction={!!user?.activeJurisdictionId}
          onAddLanguage={async () => {
            setSelectedLanguageIds([]);
            setShowAddLanguageDialog(true);
            if (user?.activeJurisdictionId) {
              await fetchJurisdictionLanguages(user.activeJurisdictionId);
            }
          }}
          onDeleteLanguage={handleDeleteLanguage}
        />

        {/* Jurisdictions — only show if more than one */}
        {jurisdictions.length > 1 && (
          <JurisdictionsCard
            jurisdictions={jurisdictions}
            isLoading={jurisdictionsLoading}
            onManage={handleManageJurisdictions}
          />
        )}

        {/* Change Password — only for password-enabled accounts */}
        <ChangePasswordCard
          authProvider={authProvider}
          isGuest={isGuest}
          onPress={handleChangePassword}
        />

        {/* Preferences → Settings link */}
        <PreferencesCard onOpenSettings={handleOpenSettings} />

        {/* Logout button — hidden for guest users */}
        {!isGuest && (
          <View className="mx-5 mt-6">
            <TouchableOpacity
              onPress={() => setShowLogoutDialog(true)}
              className="flex-row items-center justify-center rounded-xl border border-red-300 py-3 dark:border-red-800"
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons name="logout" size={18} color="#EF4444" />
              <Text className="ml-2 text-sm font-semibold text-red-500">
                {t("profile.logout.title")}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Delete account button — available for all users including guests */}
        <View className="mx-5 mt-3">
          <TouchableOpacity
            onPress={() => setShowDeleteAccountDialog(true)}
            disabled={isDeletingAccount}
            className="flex-row items-center justify-center rounded-xl border border-red-300 py-3 dark:border-red-800"
            activeOpacity={0.7}
          >
            {isDeletingAccount ? (
              <ActivityIndicator size="small" color="#EF4444" />
            ) : (
              <MaterialCommunityIcons name="account-remove" size={18} color="#EF4444" />
            )}
            <Text className="ml-2 text-sm font-semibold text-red-500">
              {isDeletingAccount
                ? t("profile.deleteAccount.deleting")
                : (isGuest ? t("profile.deleteAccount.buttonGuest") : t("profile.deleteAccount.button"))}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Logout confirmation modal */}
      <LogoutModal
        visible={showLogoutDialog}
        onCancel={() => setShowLogoutDialog(false)}
        onConfirm={handleLogout}
      />

      {/* Delete account confirmation modal */}
      <DeleteAccountModal
        visible={showDeleteAccountDialog}
        onCancel={() => setShowDeleteAccountDialog(false)}
        onConfirm={handleDeleteAccount}
        isDeleting={isDeletingAccount}
        isGuest={isGuest}
      />

      {/* Add language modal */}
      <AddLanguageModal
        visible={showAddLanguageDialog}
        availableLanguages={availableLanguages}
        selectedIds={selectedLanguageIds}
        isAdding={isAddingLanguage}
        isLoadingLanguages={jurisdictionLanguagesLoading}
        onToggle={toggleLanguageSelection}
        onAdd={handleAddLanguage}
        onClose={() => {
          setShowAddLanguageDialog(false);
          setSelectedLanguageIds([]);
        }}
      />
    </AppScreen>
  );
}

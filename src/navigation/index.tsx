import { useMemo, useState, useCallback, useRef } from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { NavigationContainer, type Theme } from "@react-navigation/native";
import { BottomTabNavigator } from "./BottomTabNavigator";
import { SplashScreen } from "@/screens/splash";
import { JurisdictionSelectionScreen } from "@/screens/jurisdiction";
import { NetworkErrorScreen } from "@/screens/error";
import { AppScreen, LoadingState, ErrorState } from "@/components/common";
import { useJurisdictionFlow, useSubscriptionSync } from "@/hooks";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";

export function RootNavigator() {
  const [splashDone, setSplashDone] = useState(false);
  const { t } = useTranslation();
  const { colors, isDark } = useResolvedTheme();

  const {
    flowState,
    jurisdictions,
    isError,
    guestError,
    refetch,
    retryGuest,
  } = useJurisdictionFlow();

  // Sync subscription state from RevenueCat on startup + foreground
  useSubscriptionSync();

  const enteredMainAppRef = useRef(false);

  if (flowState === "ready" || flowState === "signedOut") {
    enteredMainAppRef.current = true;
  }

  const handleSplashReady = useCallback(() => {
    setSplashDone(true);
  }, []);

  const navigationTheme: Theme = useMemo(
    () => ({
      dark: isDark,
      colors: {
        primary: "#3ECFA0",
        background: colors.background,
        card: colors.card,
        text: colors.text,
        border: colors.border,
        notification: "#E53E3E",
      },
      fonts: {
        regular: { fontFamily: "System", fontWeight: "400" as const },
        medium: { fontFamily: "System", fontWeight: "500" as const },
        bold: { fontFamily: "System", fontWeight: "700" as const },
        heavy: { fontFamily: "System", fontWeight: "800" as const },
      },
    }),
    [isDark, colors],
  );

  // Phase 1: Splash animation (rendered outside NavigationContainer — no nav hooks used)
  if (!splashDone) {
    return <SplashScreen onReady={handleSplashReady} />;
  }

  // Determine what to render inside the always-mounted NavigationContainer
  const renderContent = () => {
    // Phase 2: Error — check BEFORE loading so errors are never hidden behind a loader
    if (isError) {
      return <NetworkErrorScreen onRetry={() => refetch()} />;
    }

    // Phase 3: Guest auth error (first-time guest creation failed)
    if (flowState === "authError") {
      const errorMessage =
        guestError === "noLanguagesAvailable"
          ? t("guest.noLanguagesAvailable")
          : t("guest.sessionFailed");

      return (
        <AppScreen>
          <ErrorState
            icon="🔒"
            title={t("guest.sessionFailedTitle")}
            message={errorMessage}
            onRetry={retryGuest}
          />
        </AppScreen>
      );
    }

    // Phase 4: Signed-out registered user → let them into the app.
    // Auth guards on secured features (Practice, Mock Test, Profile) will
    // redirect to SignInScreen when they try to access those features.
    // flowState === "signedOut" falls through to Phase 8 (main app).

    // Phase 5: Loading (storage check or API fetch in progress)
    // Phase 6: Authenticating (guest creation or session refresh in progress)
    // Once the main app has been shown, keep NavigationContainer mounted during
    // transient auth state changes to prevent navigation context loss.
    if (flowState === "loading" || flowState === "authenticating") {
      if (!enteredMainAppRef.current) {
        return (
          <AppScreen>
            <LoadingState
              message={
                flowState === "authenticating"
                  ? t("session.restoring")
                  : undefined
              }
            />
          </AppScreen>
        );
      }
    }

    // Phase 7: Jurisdiction selection
    if (flowState === "select") {
      return <JurisdictionSelectionScreen jurisdictions={jurisdictions} />;
    }

    // Phase 8: Main app
    return <BottomTabNavigator />;
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <View style={{ flex: 1 }} className="font-scale">
        {renderContent()}
      </View>
    </NavigationContainer>
  );
}

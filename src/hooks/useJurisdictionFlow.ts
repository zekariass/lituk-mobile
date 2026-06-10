import { useEffect, useRef, useState, useCallback } from "react";
import { useJurisdictionStore } from "@/store/jurisdiction";
import { useAuthStore } from "@/store/auth";
import { tokenService } from "@/services/auth/tokenService";
import { sessionStorage } from "@/services/auth/sessionStorage";
import { refreshTokens } from "@/services/auth/refreshService";
import { useJurisdictions } from "./useJurisdictions";
import { useGuestAuth, type GuestAuthStatus } from "./useGuestAuth";
import { captureGuestForMigration } from "@/services/auth/guestMigrationService";
import type { JurisdictionResponse, AuthStatus } from "@/types";

export type JurisdictionFlowState =
  | "loading"
  | "select"
  | "authenticating"
  | "authError"
  | "signedOut"
  | "ready";

export function useJurisdictionFlow() {
  const {
    jurisdiction,
    isLoaded,
    loadJurisdiction,
    setJurisdiction,
  } = useJurisdictionStore();

  const {
    isAuthenticated,
    isLoading: authLoading,
    userType,
    authStatus,
    hydrateSession,
    setGuestSession,
    markSignedOut,
  } = useAuthStore();

  const {
    status: guestStatus,
    error: guestError,
    createGuestSession,
    retry: retryGuest,
  } = useGuestAuth();

  // Track session refresh state for Case B
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  // Only fetch if storage loaded and no stored jurisdiction
  const needsFetch = isLoaded && !jurisdiction;

  const {
    data: jurisdictions,
    isLoading,
    isError,
    refetch,
  } = useJurisdictions({ enabled: needsFetch });

  // Prevent duplicate auto-select calls
  const autoSelectTriggered = useRef(false);
  // Prevent duplicate guest auth triggers
  const guestAuthTriggered = useRef(false);
  // Prevent duplicate session refresh triggers
  const sessionRefreshTriggered = useRef(false);

  // Load stored jurisdiction + hydrate auth state on mount
  useEffect(() => {
    loadJurisdiction();
    hydrateSession();
  }, [loadJurisdiction, hydrateSession]);

  // Reset recovery refs when auth is fully cleared externally
  // (e.g. "Continue as guest" button on SignInScreen / SignUpScreen
  // calls markNeedsGuestRecreate which clears userType to null).
  // Without this, the refs stay true and guest re-creation never triggers.
  useEffect(() => {
    if (!isLoaded || authLoading) return;
    if (userType === null && authStatus === "idle" && !isAuthenticated) {
      guestAuthTriggered.current = false;
      sessionRefreshTriggered.current = false;
    }
  }, [isLoaded, authLoading, userType, authStatus, isAuthenticated]);

  // Auto-select when exactly 1 jurisdiction is returned
  useEffect(() => {
    if (autoSelectTriggered.current) return;
    if (!needsFetch || isLoading || isError || !jurisdictions) return;

    if (jurisdictions.length === 1) {
      autoSelectTriggered.current = true;
      const j = jurisdictions[0];
      setJurisdiction({
        id: j.id,
        code: j.code,
        name: j.name,
        countryCode: j.country.code,
      });
    }
  }, [needsFetch, isLoading, isError, jurisdictions, setJurisdiction]);

  // Session startup logic — Cases A through E
  useEffect(() => {
    if (!isLoaded || !jurisdiction) return;
    if (authLoading) return;

    // CASE A: authenticated → ready (handled by deriveFlowState)
    if (isAuthenticated) return;

    // Signed-out registered user → show sign-in (no refresh attempt)
    if (authStatus === "signedOut") return;

    // CASE B: metadata exists (guest OR user), no access token → try refresh
    if (userType !== null && !sessionRefreshTriggered.current) {
      sessionRefreshTriggered.current = true;
      attemptSessionRefresh();
      return;
    }

    // CASE D: no session metadata at all → first-time guest creation
    if (userType === null && !guestAuthTriggered.current) {
      if (guestStatus === "loading") return;
      guestAuthTriggered.current = true;
      createGuestSession(jurisdiction.id);
    }
  }, [
    isLoaded,
    jurisdiction,
    authLoading,
    isAuthenticated,
    userType,
    authStatus,
    guestStatus,
    createGuestSession,
  ]);

  // Attempt session refresh for Case B
  const attemptSessionRefresh = useCallback(async () => {
    setRefreshing(true);
    setRefreshError(null);

    try {
      const storedRefreshToken = await tokenService.getRefreshToken();

      if (!storedRefreshToken) {
        // CASE C: both tokens missing
        const state = useAuthStore.getState();
        if (state.isGuest && state.userId) {
          // Guest: capture for migration, then trigger recreation
          await captureGuestForMigration(true, state.userId);
          if (__DEV__)
            console.log("[JurisdictionFlow] No refresh token for guest, captured for migration:", state.userId);
          await state.markNeedsGuestRecreate();
        } else {
          // Registered user or unknown: sign out (preserves identity)
          await tokenService.clearTokens();
          markSignedOut();
        }
        setRefreshing(false);
        return;
      }

      const authResponse = await refreshTokens(storedRefreshToken);

      // Save new tokens
      await tokenService.setAccessToken(authResponse.accessToken);
      await tokenService.setRefreshToken(authResponse.refreshToken);

      // Update session metadata (expanded fields)
      const newUserType = authResponse.guest ? "guest" : "user";
      await sessionStorage.setSessionMetadata({
        userType: newUserType,
        userId: authResponse.userId,
        email: authResponse.email ?? null,
        fullName: authResponse.fullName ?? null,
        guest: authResponse.guest,
        authProvider: authResponse.authProvider ?? null,
        activeJurisdictionId: authResponse.activeJurisdictionId ?? null,
      });

      // Update store
      if (authResponse.guest) {
        setGuestSession(authResponse.userId);
      } else {
        useAuthStore.getState().setUserSession(authResponse.userId);
      }
    } catch {
      // Refresh failed — differentiate guest vs registered
      const state = useAuthStore.getState();
      if (state.isGuest && state.userId) {
        // Guest: capture for migration, then trigger recreation
        await captureGuestForMigration(true, state.userId);
        if (__DEV__)
          console.log("[JurisdictionFlow] Guest refresh failed, captured for migration:", state.userId);
        await state.markNeedsGuestRecreate();
      } else {
        // Registered user or unknown: sign out
        await tokenService.clearTokens();
        markSignedOut();
      }
    } finally {
      setRefreshing(false);
    }
  }, [setGuestSession, markSignedOut]);

  const handleRetryGuest = () => {
    if (jurisdiction) {
      guestAuthTriggered.current = false;
      retryGuest(jurisdiction.id);
    }
  };

  const handleRetryRefresh = () => {
    if (jurisdiction) {
      sessionRefreshTriggered.current = false;
      setRefreshError(null);
      attemptSessionRefresh();
    }
  };

  // Derive flow state from current data
  const flowState: JurisdictionFlowState = deriveFlowState(
    isLoaded,
    jurisdiction !== null,
    isAuthenticated,
    authLoading,
    needsFetch,
    isLoading,
    jurisdictions,
    guestStatus,
    userType,
    authStatus,
    refreshing,
    refreshError,
  );

  return {
    flowState,
    jurisdictions: jurisdictions ?? [],
    isError: needsFetch && isError,
    guestError,
    refetch,
    retryGuest: handleRetryGuest,
  };
}

function deriveFlowState(
  isLoaded: boolean,
  hasJurisdiction: boolean,
  isAuthenticated: boolean,
  authLoading: boolean,
  needsFetch: boolean,
  isLoading: boolean,
  jurisdictions: JurisdictionResponse[] | undefined,
  guestStatus: GuestAuthStatus,
  userType: string | null,
  authStatus: AuthStatus,
  refreshing: boolean,
  refreshError: string | null,
): JurisdictionFlowState {
  // Storage not loaded yet or auth state still loading
  if (!isLoaded || authLoading) return "loading";

  // CASE A: Have jurisdiction + already authenticated → ready
  if (hasJurisdiction && isAuthenticated) return "ready";

  // Explicit sign-out → prompt sign-in (no recovery attempt)
  if (hasJurisdiction && authStatus === "signedOut") return "signedOut";

  // Session refresh in progress (Case B — both guest and user)
  if (hasJurisdiction && refreshing) return "authenticating";

  // Registered user: refresh failed or signed out → signedOut (auth guards handle)
  if (hasJurisdiction && userType === "user" && !isAuthenticated) {
    return "signedOut";
  }

  // Have jurisdiction but not authenticated → guest auth in progress (Case D)
  if (hasJurisdiction && !isAuthenticated) {
    if (guestStatus === "error") return "authError";
    return "authenticating";
  }

  // Waiting for jurisdiction API
  if (needsFetch && isLoading) return "loading";

  // API returned data — show selection (single-jurisdiction case is handled by auto-select effect)
  if (jurisdictions && jurisdictions.length !== 1) return "select";

  // Fallback: still resolving (auto-select in progress, or waiting)
  return "loading";
}

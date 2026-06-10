import { queryClient } from "@/config/queryClient";
import { useUserStore } from "@/store/user";
import { useFlaggedQuestionsStore } from "@/store/flagged-questions";
import { useTrafficSignsStore } from "@/store/traffic-signs";
import { useSubscriptionStore } from "@/store/subscription";
import { useRevisionStore } from "@/store/revision";
import { useJurisdictionLanguageStore } from "@/store/jurisdiction-language";
import { useComplianceStore } from "@/store/compliance";
import { useMockTestStore } from "@/store/mock-test";

/**
 * Clears all user-specific cached data when transitioning from guest to user.
 * This ensures that old guest data is not displayed after sign-in/upgrade.
 *
 * This function:
 * - Resets all Zustand stores that contain user-specific data
 * - Clears the React Query cache so screens re-fetch fresh data
 */
export function clearUserDataOnSignIn(): void {
  // Reset Zustand stores that hold user-specific data
  useUserStore.getState().reset();
  useFlaggedQuestionsStore.getState().reset();
  useTrafficSignsStore.getState().reset();
  useSubscriptionStore.getState().reset();
  useRevisionStore.getState().resetSession();
  useJurisdictionLanguageStore.getState().reset();
  useComplianceStore.getState().reset();
  useMockTestStore.getState().clearTest();

  // Clear React Query cache so all queries re-fetch with new auth
  queryClient.clear();
}

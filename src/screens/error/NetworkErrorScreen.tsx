import { AppScreen, NetworkErrorState } from "@/components/common";

interface NetworkErrorScreenProps {
  onRetry?: () => void;
}

/**
 * Full-screen network error view.
 * Theme-aware. Use when the entire screen depends on a failed network call.
 */
export function NetworkErrorScreen({ onRetry }: NetworkErrorScreenProps) {
  return (
    <AppScreen>
      <NetworkErrorState onRetry={onRetry} />
    </AppScreen>
  );
}

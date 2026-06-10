import { Dimensions, Platform } from "react-native";

/**
 * Centralized theme tokens for the Life In The UK Test Practice app.
 *
 * NativeWind handles visual switching via `dark:` class variants.
 * These tokens are for programmatic use (navigation themes, StatusBar, etc.)
 * and serve as the single source of truth for the design system.
 */

// ── Tablet Detection ──────────────────────────────────────────────────
const TABLET_MIN_WIDTH = 768;
const TABLET_FONT_SCALE = 1.3;
const screenWidth = Dimensions.get("window").width;
const isTablet =
  (Platform.OS === "ios" && (Platform as any).isPad) ||
  screenWidth >= TABLET_MIN_WIDTH;
const fontScale = isTablet ? TABLET_FONT_SCALE : 1;

// ── Brand Colors ───────────────────────────────────────────────────────
export const brandColors = {
  primary: "#08805e",
  primaryLight: "#6EDBB8",
  primaryDark: "#2BA87E",
  secondary: "#E53E3E",
  accent: "#38BDF8",
} as const;

// ── Semantic Palette (runtime use) ─────────────────────────────────────
export const palette = {
  light: {
    background: "#FFFFFF",
    surface: "#F8FAFC",
    surfaceElevated: "#F1F5F9",
    text: "#0F172A",
    textSecondary: "#64748B",
    textTertiary: "#94A3B8",
    border: "#E2E8F0",
    icon: "#475569",
    tabBar: "#FFFFFF",
    tabBarBorder: "#E2E8F0",
    card: "#FFFFFF",
  },
  dark: {
    background: "#0F172A",
    surface: "#1E293B",
    surfaceElevated: "#334155",
    text: "#F8FAFC",
    textSecondary: "#94A3B8",
    textTertiary: "#64748B",
    border: "#334155",
    icon: "#94A3B8",
    tabBar: "#1E293B",
    tabBarBorder: "#334155",
    card: "#1E293B",
  },
} as const;

// ── Spacing Scale ──────────────────────────────────────────────────────
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
} as const;

// ── Border Radius ──────────────────────────────────────────────────────
export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  "2xl": 20,
  full: 9999,
} as const;

// ── Typography Sizes ───────────────────────────────────────────────────
export const fontSize = {
  xs: Math.round(12 * fontScale),
  sm: Math.round(14 * fontScale),
  base: Math.round(16 * fontScale),
  lg: Math.round(18 * fontScale),
  xl: Math.round(20 * fontScale),
  "2xl": Math.round(24 * fontScale),
  "3xl": Math.round(30 * fontScale),
  "4xl": Math.round(36 * fontScale),
} as const;

// ── Shadows ────────────────────────────────────────────────────────────
export const shadows = {
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
} as const;

// ── Theme Mode Type ────────────────────────────────────────────────────
export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

/**
 * Returns the runtime palette for a given resolved theme.
 */
export function getThemePalette(theme: ResolvedTheme) {
  return palette[theme];
}

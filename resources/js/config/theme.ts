import type { CSSProperties } from "react";

/**
 * Global App-Level Theme & Color Tokens
 * -------------------------------------
 * Update any color or styling token here once; AppLayout injects these
 * as CSS variables on the root container and documentElement so every Tailwind
 * utility and component inherits them across the app.
 */

export const APP_THEME = {
  colors: {
    background: "#fffbf5",
    foreground: "#1c1917",
    surface: "#fef4e6",
    surfaceStrong: "#f9e6cc",
    primary: "#c2410c",
    primaryHover: "#9a3412",
    accentGold: "#d97706",
    maroon: "#4a1510",
    muted: "#57534e",
    border: "#ead5be",
    heroBg: "#2a0e09",
    heroOverlayFrom: "rgba(37, 11, 7, 0.95)",
    heroOverlayVia: "rgba(59, 18, 12, 0.85)",
    heroOverlayTo: "rgba(37, 11, 7, 0.6)",
  },
  radii: {
    card: "1rem",
    pill: "9999px",
  },
} as const;

export function getThemeCssVariables(): CSSProperties {
  const { colors } = APP_THEME;
  return {
    "--background": colors.background,
    "--foreground": colors.foreground,
    "--surface": colors.surface,
    "--surface-strong": colors.surfaceStrong,
    "--primary": colors.primary,
    "--primary-hover": colors.primaryHover,
    "--accent-gold": colors.accentGold,
    "--maroon": colors.maroon,
    "--muted": colors.muted,
    "--border": colors.border,
    "--hero-bg": colors.heroBg,
    "--hero-overlay-from": colors.heroOverlayFrom,
    "--hero-overlay-via": colors.heroOverlayVia,
    "--hero-overlay-to": colors.heroOverlayTo,
  } as CSSProperties;
}

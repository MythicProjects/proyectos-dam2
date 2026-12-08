import { borders, colors, fonts, mediaColors, radius, shadows, spacing, typography } from "./tokens";

// ─── Theme ───────────────────────────────────────────────────────────────────
export const theme = { colors, mediaColors, spacing, radius, borders, shadows, fonts, typography } as const;

// ─── Types ───────────────────────────────────────────────────────────────────
export type Theme = typeof theme;
export type SpacingKey = keyof Theme["spacing"];
export type RadiusKey = keyof Theme["radius"];
export type ShadowKey = keyof Theme["shadows"];
export type TypographyKey = keyof Theme["typography"];

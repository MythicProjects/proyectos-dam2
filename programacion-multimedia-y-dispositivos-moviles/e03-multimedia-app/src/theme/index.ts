import { elevation } from "./elevation";
import { aurora, colors, radius, spacing, typography } from "./tokens";

export const theme = { colors, spacing, radius, typography, elevation, aurora } as const;

export type Theme = typeof theme;
export type SpacingKey = keyof Theme["spacing"];
export type RadiusKey = keyof Theme["radius"];
export type TypographyKey = keyof Theme["typography"];
export type ElevationKey = keyof Theme["elevation"];

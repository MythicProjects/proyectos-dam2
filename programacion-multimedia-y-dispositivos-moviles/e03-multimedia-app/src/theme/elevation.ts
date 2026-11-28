/**
 * Elevation presets as `boxShadow` strings. Aurora UI is mostly flat: only
 * floating elements (FAB, modal) get a soft dark shadow to lift them off the
 * background. Everything else uses "none" (the RN parser treats it as no shadow).
 */
export const elevation = {
	floating: "0px 8px 24px rgba(0, 0, 0, 0.45)",
	none: "none",
} as const;

/**
 * Design tokens: the only place where raw colors, sizes and font metrics live.
 * Components read them through `theme` (src/theme/index.ts).
 *
 * Contrast of every text color was calculated (WCAG 2.x) against its real
 * backdrop, including the worst case of two aurora blobs overlapping at full
 * strength behind a surface. All text pairs are >= 4.5:1.
 */

export const colors = {
	background: "#0b1020",
	/** Aurora blob colors (opaque); AuroraBackground applies `aurora.opacity`. */
	aurora: ["#7c3aed", "#2563eb", "#0891b2", "#c026d3"],
	surface: "rgba(255, 255, 255, 0.10)",
	/** Denser surface for the modal and pressed controls. */
	surfaceStrong: "rgba(255, 255, 255, 0.18)",
	border: "rgba(255, 255, 255, 0.18)",
	textPrimary: "#ffffff",
	textSecondary: "rgba(255, 255, 255, 0.75)",
	accent: "#6246ea",
	accentText: "#ffffff",
	danger: "#ffbdbd",
	/** Backdrop behind the modal: the app background, mostly opaque. */
	overlay: "rgba(11, 16, 32, 0.80)",
} as const;

/** Aurora background behavior. */
export const aurora = {
	/** Peak alpha at a blob's center. Raising it lowers text contrast. */
	opacity: 0.3,
	/** Slow drift of the blobs. Off by default: a static background costs nothing. */
	drift: false as boolean,
	driftDurationMs: 20000,
	/** Max drift per axis, in px. */
	driftDistance: 40,
} as const;

export const spacing = {
	xs: 4,
	sm: 8,
	md: 12,
	lg: 16,
	xl: 24,
} as const;

export const radius = {
	sm: 6,
	md: 12,
	lg: 20,
	full: 9999,
} as const;

export const typography = {
	title: { fontSize: 24, fontWeight: "700", lineHeight: 30 },
	subtitle: { fontSize: 18, fontWeight: "600", lineHeight: 24 },
	body: { fontSize: 15, fontWeight: "400", lineHeight: 21 },
	caption: { fontSize: 13, fontWeight: "400", lineHeight: 18 },
} as const;

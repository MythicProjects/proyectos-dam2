// ─── Colors ──────────────────────────────────────────────────────────────────
// "Retro 70s" palette. Flat colors only: no gradients, blur or soft shadows.
// Contrast rule: on orange, red, teal, aqua and peach, text and icons are always `ink`.
export const colors = {
	ink: "#0F254E", // text, borders and hard shadows
	inkSoft: "#0C436A", // secondary text, video backgrounds
	background: "#FBF1DC",
	surface: "#F4DBAC",
	teal: "#068CA1",
	aqua: "#60B6BB",
	peach: "#F3A672",
	orange: "#E8763F",
	red: "#E53F29", // fill only (record buttons), never text
	danger: "#B8301F", // error text
	// The only translucent color: the backdrop of the + menu.
	overlay: "rgba(15, 37, 78, 0.6)",
} as const;

// Title bar color of each memory window, by type.
export const mediaColors = {
	image: colors.aqua,
	video: colors.teal,
	audio: colors.orange,
} as const;

// ─── Spacing ─────────────────────────────────────────────────────────────────
export const spacing = {
	xs: 4,
	sm: 8,
	md: 12,
	lg: 16,
	xl: 24,
} as const;

// ─── Radius ──────────────────────────────────────────────────────────────────
// Almost square corners: small pieces 2–4, windows and buttons 6, big buttons 8–12.
export const radius = {
	xs: 2,
	sm: 4,
	md: 6,
	lg: 8,
	xl: 12,
} as const;

// ─── Borders ─────────────────────────────────────────────────────────────────
export const borders = {
	regular: 2,
	thick: 3, // + button and camera shutter
} as const;

// ─── Hard shadows ────────────────────────────────────────────────────────────
// Offset (px) of the solid ink block drawn behind an element.
export const shadows = {
	sm: 3, // small pieces: tags, chips, cells
	md: 4, // buttons and windows
	lg: 5, // + button and shutter
	xl: 6, // big record button
} as const;

// ─── Fonts ───────────────────────────────────────────────────────────────────
// One family name per .ttf file (loaded in src/app/_layout.tsx). On Android a
// custom font ignores `fontWeight`, so each weight is its own family.
export const fonts = {
	display: "ArchivoBlack", // titles, labels, buttons with text
	body: "Archivo-Medium", // normal text (500)
	bodyBold: "Archivo-Bold", // emphasized text (700)
	mono: "SpaceMono", // file names, times, technical values (400)
	monoBold: "SpaceMono-Bold", // big counters (700)
} as const;

// ─── Typography ──────────────────────────────────────────────────────────────
export const typography = {
	title: { fontFamily: fonts.display, fontSize: 22, lineHeight: 28 },
	subtitle: { fontFamily: fonts.display, fontSize: 16, lineHeight: 22 },
	body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21 },
	caption: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
	label: { fontFamily: fonts.display, fontSize: 12, lineHeight: 16 },
} as const;

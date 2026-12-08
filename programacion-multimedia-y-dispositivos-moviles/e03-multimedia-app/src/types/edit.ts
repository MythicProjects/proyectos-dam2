import type { ImageFormat } from "./media";

// ─── Edit operations ─────────────────────────────────────────────────────────
export type AspectRatio = {
	label: string;
	w: number;
	h: number;
};

export type EditOperation =
	| { type: "resize"; width: number }
	| { type: "crop"; ratio: AspectRatio }
	| { type: "rotate"; degrees: 90 }
	| { type: "flip"; axis: "horizontal" | "vertical" };

// ─── Output format ───────────────────────────────────────────────────────────
export type OutputFormat = {
	format: ImageFormat;
	compress: number;
};

// ─── Geometry ────────────────────────────────────────────────────────────────
export type Size = {
	width: number;
	height: number;
};

export type CropRect = {
	originX: number;
	originY: number;
	width: number;
	height: number;
};

// ─── Preview ─────────────────────────────────────────────────────────────────
export type EditPreview = Size & {
	uri: string;
	sizeKB: number | null;
};

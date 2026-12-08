// ─── Media items ─────────────────────────────────────────────────────────────
// Fields every memory has, whatever its type.
type BaseItem = {
	id: string;
	uri: string;
	createdAt: number;
	mimeType: string | null;
	fileSize: number | null;
};

export type ImageItem = BaseItem & {
	type: "image";
	width: number;
	height: number;
};

export type VideoItem = BaseItem & {
	type: "video";
	width: number | null;
	height: number | null;
	durationSec: number | null;
	// "remote" videos (links) are not copied to the device.
	source: "local" | "remote";
};

export type AudioItem = BaseItem & {
	type: "audio";
	durationSec: number | null;
	// Levels (0–1, about 40) measured while recording. expo-audio cannot give the
	// waveform of a file, so we keep what the microphone measured to draw it later.
	waveform: number[] | null;
};

// Discriminated union: checking `item.type` tells TypeScript which fields exist.
export type MediaItem = ImageItem | VideoItem | AudioItem;

export type MediaType = MediaItem["type"];

// ─── Processed image ─────────────────────────────────────────────────────────
export type ImageFormat = "jpeg" | "png" | "webp";

export type ProcessedImage = {
	id: string;
	uri: string;
	width: number;
	height: number;
	format: ImageFormat;
	compress: number;
	sizeKB: number | null;
	label: string;
};

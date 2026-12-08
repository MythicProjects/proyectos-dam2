import type { AudioItem, ImageItem, MediaItem, VideoItem } from "@/types/media";

// ─── Types ───────────────────────────────────────────────────────────────────
export type ImageAsset = {
	uri: string;
	width: number;
	height: number;
	mimeType?: string | null;
	fileSize?: number | null;
};

export type VideoAsset = {
	uri: string;
	width?: number | null;
	height?: number | null;
	durationSec: number | null;
	mimeType?: string | null;
	fileSize?: number | null;
};

export type AudioAsset = {
	uri: string;
	durationSec: number;
	waveform: number[] | null;
	fileSize?: number | null;
};

// Shape of an expo-image-picker asset (only the fields we read).
export type PickedAsset = ImageAsset & {
	type?: string | null;
	duration?: number | null;
};

// ─── ID generation ───────────────────────────────────────────────────────────
let sequence = 0;

function createId(createdAt: number): string {
	sequence += 1;
	const random = Math.random().toString(36).slice(2, 8);
	return `${createdAt.toString(36)}-${sequence.toString(36)}-${random}`;
}

// ─── Item creation ───────────────────────────────────────────────────────────
export function toImageItem(asset: ImageAsset, createdAt: number = Date.now()): ImageItem {
	return {
		type: "image",
		id: createId(createdAt),
		uri: asset.uri,
		width: asset.width,
		height: asset.height,
		mimeType: asset.mimeType ?? null,
		fileSize: asset.fileSize ?? null,
		createdAt,
	};
}

export function toVideoItem(asset: VideoAsset, createdAt: number = Date.now()): VideoItem {
	return {
		type: "video",
		id: createId(createdAt),
		uri: asset.uri,
		width: asset.width ?? null,
		height: asset.height ?? null,
		durationSec: asset.durationSec,
		source: "local",
		mimeType: asset.mimeType ?? null,
		fileSize: asset.fileSize ?? null,
		createdAt,
	};
}

// The recorder uses the HIGH_QUALITY preset, which writes AAC in an .m4a file.
export const AUDIO_MIME_TYPE = "audio/m4a";

export function toAudioItem(asset: AudioAsset, createdAt: number = Date.now()): AudioItem {
	return {
		type: "audio",
		id: createId(createdAt),
		uri: asset.uri,
		durationSec: asset.durationSec,
		waveform: asset.waveform,
		mimeType: AUDIO_MIME_TYPE,
		fileSize: asset.fileSize ?? null,
		createdAt,
	};
}

export function fromPickedAsset(asset: PickedAsset): MediaItem {
	if (asset.type === "video") {
		// The picker gives the duration in milliseconds; memories store seconds.
		const durationSec = asset.duration != null ? Math.round(asset.duration / 1000) : null;
		return toVideoItem({ ...asset, durationSec });
	}
	return toImageItem(asset);
}

// The camera saves .mov on iOS and .mp4 on Android.
export function videoMimeType(uri: string): string {
	return uri.toLowerCase().endsWith(".mov") ? "video/quicktime" : "video/mp4";
}

// ─── Remote videos ───────────────────────────────────────────────────────────
export const HLS_MIME_TYPE = "application/x-mpegURL";
export const MP4_MIME_TYPE = "video/mp4";

// Only http(s) links can be streamed; anything else is rejected before loading.
export function isValidVideoUrl(url: string): boolean {
	return url.startsWith("http://") || url.startsWith("https://");
}

// HLS streams are playlists ending in .m3u8 (the query string and hash are ignored).
export function isHlsUrl(url: string): boolean {
	const path = url.split(/[?#]/)[0];
	return path.toLowerCase().endsWith(".m3u8");
}

export type VideoSourceKind = "local" | "remote" | "hls";

export function videoSourceKind(item: VideoItem): VideoSourceKind {
	if (item.source === "local") return "local";
	return item.mimeType === HLS_MIME_TYPE || isHlsUrl(item.uri) ? "hls" : "remote";
}

// A link is stored as is: there is no file to copy, so size and resolution are unknown.
export function toRemoteVideoItem(url: string, durationSec: number | null, createdAt: number = Date.now()): VideoItem {
	return {
		type: "video",
		id: createId(createdAt),
		uri: url,
		width: null,
		height: null,
		durationSec,
		source: "remote",
		mimeType: isHlsUrl(url) ? HLS_MIME_TYPE : MP4_MIME_TYPE,
		fileSize: null,
		createdAt,
	};
}

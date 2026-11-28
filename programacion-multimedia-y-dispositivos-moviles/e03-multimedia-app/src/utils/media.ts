import type { GalleryImage } from "@/types/media";

/**
 * Minimal shape of a picked asset. expo-image-picker's ImagePickerAsset is
 * structurally compatible, so this file does not need to import the picker.
 */
export type PickedAsset = {
	uri: string;
	width: number;
	height: number;
	mimeType?: string | null;
	fileSize?: number | null;
};

// Monotonic counter: guarantees distinct ids even when several assets are
// converted within the same millisecond (multiple selection).
let sequence = 0;

function createId(createdAt: number): string {
	sequence += 1;
	const random = Math.random().toString(36).slice(2, 8);
	return `${createdAt.toString(36)}-${sequence.toString(36)}-${random}`;
}

export function toGalleryImage(asset: PickedAsset, createdAt: number = Date.now()): GalleryImage {
	return {
		id: createId(createdAt),
		uri: asset.uri,
		width: asset.width,
		height: asset.height,
		mimeType: asset.mimeType ?? null,
		fileSize: asset.fileSize ?? null,
		createdAt,
	};
}

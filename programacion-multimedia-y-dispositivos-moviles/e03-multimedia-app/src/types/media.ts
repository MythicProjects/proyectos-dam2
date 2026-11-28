/**
 * Image as the app knows it. Decoupled from expo-image-picker so that the rest
 * of the app (gallery, detail, future persistence) never depends on the picker.
 */
export type GalleryImage = {
	id: string;
	uri: string;
	width: number;
	height: number;
	mimeType: string | null;
	fileSize: number | null;
	/** Moment the image was added to the app (ms since epoch). */
	createdAt: number;
};

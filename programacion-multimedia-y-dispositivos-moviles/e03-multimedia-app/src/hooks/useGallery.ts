import type { GalleryImage } from "@/types/media";
import { useCallback, useMemo, useState } from "react";

/** Gallery state: the image collection and which image (by id) is open. */
export function useGallery() {
	// TODO(persistence): load on start. In a useEffect, read the metadata JSON
	// (e.g. Paths.document/gallery.json with expo-file-system) and setImages()
	// with its contents; the uris already point to the permanent copies.
	const [images, setImages] = useState<GalleryImage[]>([]);
	const [selectedId, setSelectedId] = useState<string | null>(null);

	const addImages = useCallback((newImages: GalleryImage[]) => {
		// TODO(persistence): save on add. Copy each file with expo-file-system
		// from the picker's cache uri to permanent storage (Paths.document),
		// replace `uri` with the copy and rewrite the metadata JSON.
		setImages((previous) => [...newImages, ...previous]);
	}, []);

	const select = useCallback((id: string) => setSelectedId(id), []);
	const clearSelection = useCallback(() => setSelectedId(null), []);

	const selectedImage = useMemo(
		() => images.find((image) => image.id === selectedId) ?? null,
		[images, selectedId],
	);

	return { images, addImages, selectedId, select, clearSelection, selectedImage };
}

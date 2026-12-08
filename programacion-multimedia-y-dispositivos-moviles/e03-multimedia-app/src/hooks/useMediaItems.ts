import { deleteMediaFile, loadGallery, persistMedia, saveGallery } from "@/services/mediaStorage";
import type { ImageItem, MediaItem } from "@/types/media";
import { useCallback, useEffect, useMemo, useState } from "react";

export function useMediaItems() {
	// ─── State ───────────────────────────────────────────────────────────────────
	const [items, setItems] = useState<MediaItem[]>([]);
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [loading, setLoading] = useState(true);
	const [storageError, setStorageError] = useState<string | null>(null);

	// ─── Effects ─────────────────────────────────────────────────────────────────
	useEffect(() => {
		let cancelled = false;
		loadGallery()
			.then((stored) => {
				if (cancelled) return;
				setItems((previous) => [...previous, ...stored]);
			})
			.finally(() => {
				if (!cancelled) setLoading(false);
			});
		return () => {
			cancelled = true;
		};
	}, []);

	useEffect(() => {
		if (loading) return;
		saveGallery(items).catch((e) => {
			setStorageError(e instanceof Error ? e.message : "Could not save the gallery");
		});
	}, [items, loading]);

	// ─── Actions ─────────────────────────────────────────────────────────────────
	const addItems = useCallback((newItems: MediaItem[]): MediaItem[] => {
		const persisted: MediaItem[] = [];
		for (const item of newItems) {
			try {
				persisted.push(persistMedia(item));
			} catch (e) {
				setStorageError(e instanceof Error ? e.message : "Could not copy a file");
			}
		}
		if (persisted.length > 0) {
			setStorageError(null);
			setItems((previous) => [...persisted, ...previous]);
		}
		return persisted;
	}, []);

	const removeItems = useCallback(
		(ids: string[]) => {
			const removed = new Set<string>();
			let failed = 0;
			for (const item of items) {
				if (!ids.includes(item.id)) continue;
				try {
					deleteMediaFile(item);
					removed.add(item.id);
				} catch {
					failed += 1;
				}
			}

			setStorageError(failed > 0 ? `Could not delete ${failed} item(s)` : null);
			setItems((previous) => previous.filter((item) => !removed.has(item.id)));
			setSelectedId((current) => (current != null && removed.has(current) ? null : current));
		},
		[items],
	);

	// Changes some fields of one memory. No need to save here: the save effect runs when `items` changes.
	const updateMedia = useCallback((id: string, changes: Partial<MediaItem>) => {
		setItems((previous) =>
			// The cast is safe as long as `changes` belongs to the same type of memory.
			previous.map((item) => (item.id === id ? ({ ...item, ...changes } as MediaItem) : item)),
		);
	}, []);

	const clearStorageError = useCallback(() => setStorageError(null), []);

	const select = useCallback((id: string) => setSelectedId(id), []);
	const clearSelection = useCallback(() => setSelectedId(null), []);

	// ─── Derived values ──────────────────────────────────────────────────────────
	// The editor only works with images, so any other type gives null.
	const selectedImage = useMemo((): ImageItem | null => {
		const item = items.find((candidate) => candidate.id === selectedId);
		return item?.type === "image" ? item : null;
	}, [items, selectedId]);

	// ─── Return ──────────────────────────────────────────────────────────────────
	return {
		items,
		addItems,
		removeItems,
		updateMedia,
		selectedId,
		select,
		clearSelection,
		selectedImage,
		loading,
		storageError,
		clearStorageError,
	};
}

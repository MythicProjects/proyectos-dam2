import type { ImageItem, MediaItem, MediaType } from "@/types/media";
import { Directory, File, Paths } from "expo-file-system";

// ─── Constants ───────────────────────────────────────────────────────────────
const MEDIA_DIR = new Directory(Paths.document, "media");
// Same file name as before, so the old gallery is still found.
const GALLERY_FILE = new File(Paths.document, "gallery.json");

const EXTENSIONS: Record<string, string> = {
	"image/jpeg": "jpg",
	"image/png": "png",
	"image/webp": "webp",
	"video/mp4": "mp4",
	"video/quicktime": "mov",
	"audio/mp4": "m4a",
	"audio/m4a": "m4a",
	"audio/x-m4a": "m4a",
};

// ─── File helpers ────────────────────────────────────────────────────────────
function ensureMediaDir() {
	if (!MEDIA_DIR.exists) MEDIA_DIR.create();
}

function defaultExtension(type: MediaType): string {
	// A switch on the union: TypeScript errors here if a new type is added and not handled.
	switch (type) {
		case "image":
			return "jpg";
		case "video":
			return "mp4";
		case "audio":
			return "m4a";
	}
}

// Only local files live on the device; remote videos are just a link.
function hasLocalFile(item: MediaItem): boolean {
	switch (item.type) {
		case "image":
		case "audio":
			return true;
		case "video":
			return item.source === "local";
	}
}

// ─── Media files ─────────────────────────────────────────────────────────────
export function persistMedia(item: MediaItem): MediaItem {
	if (!hasLocalFile(item)) return item;
	ensureMediaDir();
	const extension = EXTENSIONS[item.mimeType ?? ""] ?? defaultExtension(item.type);
	const destination = new File(MEDIA_DIR, `${item.id}.${extension}`);
	// The picker and the camera write to cache, which the system may clear: keep our own copy.
	new File(item.uri).copy(destination);
	return { ...item, uri: destination.uri };
}

export function deleteMediaFile(item: MediaItem) {
	if (!hasLocalFile(item)) return;
	const file = new File(item.uri);
	try {
		if (file.exists) file.delete();
	} catch (e) {
		if (!file.exists) return;
		throw e;
	}
}

// ─── Gallery index ───────────────────────────────────────────────────────────
// Items saved before memories had a "type" field. They were all images.
type StoredItem = MediaItem | Omit<ImageItem, "type">;

// Migration of older gallery.json files:
// - an item without "type" is read as an image (they were all images);
// - a voice note without "waveform" gets null (the field did not exist yet).
function migrate(stored: StoredItem): MediaItem {
	if (!("type" in stored)) return { ...stored, type: "image" };
	if (stored.type === "audio") return { ...stored, waveform: stored.waveform ?? null };
	return stored;
}

export async function loadGallery(): Promise<MediaItem[]> {
	if (!GALLERY_FILE.exists) return [];
	try {
		const parsed: unknown = JSON.parse(await GALLERY_FILE.text());
		if (!Array.isArray(parsed)) return [];

		return (parsed as StoredItem[])
			.map(migrate)
			.filter((item) => !hasLocalFile(item) || new File(item.uri).exists);
	} catch {
		return [];
	}
}

export async function saveGallery(items: MediaItem[]) {
	GALLERY_FILE.write(JSON.stringify(items));
}

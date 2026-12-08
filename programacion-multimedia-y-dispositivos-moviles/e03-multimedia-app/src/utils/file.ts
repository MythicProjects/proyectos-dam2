import { File } from "expo-file-system";

// ─── File size ───────────────────────────────────────────────────────────────
export function getFileBytes(uri: string): number | null {
	try {
		const file = new File(uri);
		return file.exists ? file.size : null;
	} catch {
		return null;
	}
}

export function getFileSized(uri: string): number | null {
	const bytes = getFileBytes(uri);
	return bytes == null ? null : Math.round(bytes / 1024);
}

// ─── Unit formatting ─────────────────────────────────────────────────────────
export function toKB(bytes: number): number {
	return Math.round(bytes / 1024);
}

export function toMegapixels(width: number, height: number): string {
	return ((width * height) / 1_000_000).toFixed(1);
}

// ─── Date formatting ─────────────────────────────────────────────────────────
// 1765112400000 → "7 dic, 14:20" (in the device language).
export function formatDateTime(timestamp: number): string {
	return new Date(timestamp).toLocaleString(undefined, {
		day: "numeric",
		month: "short",
		hour: "2-digit",
		minute: "2-digit",
	});
}

// Monday 7th at 14:20 → "lun 7 · 14:20" (in the device language). Title of the
// memory windows: the month is already in the section header, so only the
// weekday, the day and the time are needed to tell the memories apart.
export function formatCellDate(timestamp: number): string {
	const date = new Date(timestamp);
	const day = date.toLocaleString(undefined, { weekday: "short", day: "numeric" });
	const time = date.toLocaleString(undefined, { hour: "2-digit", minute: "2-digit" });
	return `${day} · ${time}`;
}

// ─── Time formatting ─────────────────────────────────────────────────────────
// 75 → "1:15" (or "01:15" with padMinutes, for the recording counter).
export function formatDuration(totalSeconds: number, padMinutes = false): string {
	const minutes = Math.floor(totalSeconds / 60);
	const seconds = Math.floor(totalSeconds % 60);
	const mm = padMinutes ? String(minutes).padStart(2, "0") : String(minutes);
	return `${mm}:${String(seconds).padStart(2, "0")}`;
}

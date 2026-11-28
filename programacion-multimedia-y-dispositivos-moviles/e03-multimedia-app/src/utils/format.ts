/** Bytes → whole kilobytes (1 KB = 1024 bytes). */
export function toKB(bytes: number): number {
	return Math.round(bytes / 1024);
}

/** Resolution → megapixels with one decimal, e.g. "12.2". */
export function toMegapixels(width: number, height: number): string {
	return ((width * height) / 1_000_000).toFixed(1);
}

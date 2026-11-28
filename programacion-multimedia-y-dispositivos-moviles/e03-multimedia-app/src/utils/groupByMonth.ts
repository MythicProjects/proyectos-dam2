import type { GalleryImage } from "@/types/media";

export type MonthGroup = {
	/** Stable key, e.g. "2026-11". */
	key: string;
	/** Human readable title, e.g. "November 2026". */
	title: string;
	images: GalleryImage[];
};

function monthKey(date: Date): string {
	const month = String(date.getMonth() + 1).padStart(2, "0");
	return `${date.getFullYear()}-${month}`;
}

function monthTitle(date: Date): string {
	return date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

/**
 * Groups images by the month they were added. Months and the images inside
 * each month are sorted newest first. Pure: does not mutate the input.
 */
export function groupByMonth(images: readonly GalleryImage[]): MonthGroup[] {
	const sorted = [...images].sort((a, b) => b.createdAt - a.createdAt);
	const groups: MonthGroup[] = [];

	for (const image of sorted) {
		const date = new Date(image.createdAt);
		const key = monthKey(date);
		const last = groups[groups.length - 1];

		// Input is sorted, so a new month always starts a new group.
		if (last?.key === key) {
			last.images.push(image);
		} else {
			groups.push({ key, title: monthTitle(date), images: [image] });
		}
	}

	return groups;
}

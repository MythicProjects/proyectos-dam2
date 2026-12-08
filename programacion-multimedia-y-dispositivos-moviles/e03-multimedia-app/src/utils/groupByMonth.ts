import type { MediaItem } from "@/types/media";

// ─── Types ───────────────────────────────────────────────────────────────────
export type MonthGroup = {
	key: string;
	title: string;
	items: MediaItem[];
};

// ─── Month labels ────────────────────────────────────────────────────────────
function monthKey(date: Date): string {
	const month = String(date.getMonth() + 1).padStart(2, "0");
	return `${date.getFullYear()}-${month}`;
}

function monthTitle(date: Date): string {
	return date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

// ─── Grouping ────────────────────────────────────────────────────────────────
export function groupByMonth(items: readonly MediaItem[]): MonthGroup[] {
	const sorted = [...items].sort((a, b) => b.createdAt - a.createdAt);
	const groups: MonthGroup[] = [];

	for (const item of sorted) {
		const date = new Date(item.createdAt);
		const key = monthKey(date);
		const last = groups[groups.length - 1];

		if (last?.key === key) {
			last.items.push(item);
		} else {
			groups.push({ key, title: monthTitle(date), items: [item] });
		}
	}

	return groups;
}

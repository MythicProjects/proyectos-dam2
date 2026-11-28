/** Pixel rectangle of one cell, already shrunk by the gap. */
export type LayoutItem = { x: number; y: number; width: number; height: number };
export type FibonacciLayout = { items: LayoutItem[]; height: number };

type Cell = readonly [x: number, y: number, size: number];
type Template = { width: number; height: number; cells: readonly Cell[] };

export const BLOCK_SIZE = 5;

/**
 * One fixed template per number of images in a block (grid units). The full
 * block is a 5×8 golden rectangle tiled by squares 5, 3, 2, 1, 1 in a spiral:
 *
 *   ┌───────────┐
 *   │           │
 *   │     5     │
 *   │           │
 *   ├───────┬───┤
 *   │       │ 2 │
 *   │   3   ├─┬─┤
 *   │       │1│1│
 *   └───────┴─┴─┘
 *
 * Incomplete blocks use their own smaller rectangle so that, once scaled,
 * they also fill the full width with no holes.
 */
export const TEMPLATES: Readonly<Record<number, Template>> = {
	5: { width: 5, height: 8, cells: [[0, 0, 5], [0, 5, 3], [3, 5, 2], [3, 7, 1], [4, 7, 1]] },
	4: { width: 5, height: 3, cells: [[0, 0, 3], [3, 0, 2], [3, 2, 1], [4, 2, 1]] },
	3: { width: 3, height: 2, cells: [[0, 0, 2], [2, 0, 1], [2, 1, 1]] },
	2: { width: 2, height: 1, cells: [[0, 0, 1], [1, 0, 1]] },
	1: { width: 1, height: 1, cells: [[0, 0, 1]] },
};

/**
 * Returns the problems found in a template (empty array = valid).
 * Sum of size² must equal width × height; with every cell inside the
 * rectangle and no overlaps, that means the rectangle is tiled with no holes.
 */
export function validateTemplate(template: Template): string[] {
	const errors: string[] = [];
	const area = template.cells.reduce((sum, [, , size]) => sum + size * size, 0);

	if (area !== template.width * template.height) {
		errors.push(`area ${area} != ${template.width}×${template.height}`);
	}

	template.cells.forEach(([x, y, size], i) => {
		if (x < 0 || y < 0 || x + size > template.width || y + size > template.height) {
			errors.push(`cell ${i} out of bounds`);
		}
		template.cells.slice(i + 1).forEach(([bx, by, bSize], offset) => {
			if (x < bx + bSize && bx < x + size && y < by + bSize && by < y + size) {
				errors.push(`cells ${i} and ${i + 1 + offset} overlap`);
			}
		});
	});

	return errors;
}

// Development-only check: fails fast if someone edits a template wrongly.
declare const __DEV__: boolean | undefined;
if (typeof __DEV__ !== "undefined" && __DEV__) {
	for (const [count, template] of Object.entries(TEMPLATES)) {
		const errors = validateTemplate(template);
		if (template.cells.length !== Number(count) || errors.length > 0) {
			throw new Error(`Invalid Fibonacci template ${count}: ${errors.join(", ") || "wrong cell count"}`);
		}
	}
}

/**
 * Positions `count` cells in stacked blocks of up to 5, each scaled to `width`.
 * Cell edges are rounded (not sizes), so the end of a cell is exactly the
 * start of the next and no 1 px lines appear. The gap is applied by shrinking
 * each cell gap/2 on every side, never by adding it to positions.
 * Pure: same input → same output, no side effects.
 */
export function fibonacciLayout(count: number, width: number, gap: number): FibonacciLayout {
	if (count <= 0 || width <= 0) {
		return { items: [], height: 0 };
	}

	const items: LayoutItem[] = [];
	const inset = gap / 2;
	let blockTop = 0;

	for (let start = 0; start < count; start += BLOCK_SIZE) {
		const template = TEMPLATES[Math.min(BLOCK_SIZE, count - start)];
		const unit = width / template.width;

		for (const [x, y, size] of template.cells) {
			const left = Math.round(x * unit);
			const right = Math.round((x + size) * unit);
			const top = Math.round(y * unit);
			const bottom = Math.round((y + size) * unit);

			items.push({
				x: left + inset,
				y: blockTop + top + inset,
				width: right - left - gap,
				height: bottom - top - gap,
			});
		}

		// Rounded the same way as the cell edges, so blocks touch exactly.
		blockTop += Math.round(template.height * unit);
	}

	return { items, height: blockTop };
}

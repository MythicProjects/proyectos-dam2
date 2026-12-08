// ─── Types ───────────────────────────────────────────────────────────────────
export type LayoutItem = { x: number; y: number; width: number; height: number };
export type FibonacciLayout = { items: LayoutItem[]; height: number };

type Cell = readonly [x: number, y: number, size: number];
type Template = { width: number; height: number; cells: readonly Cell[] };

// ─── Constants ───────────────────────────────────────────────────────────────
export const BLOCK_SIZE = 5;

export const TEMPLATES: Readonly<Record<number, Template>> = {
	5: { width: 5, height: 8, cells: [[0, 0, 5], [0, 5, 3], [3, 5, 2], [3, 7, 1], [4, 7, 1]] },
	4: { width: 5, height: 3, cells: [[0, 0, 3], [3, 0, 2], [3, 2, 1], [4, 2, 1]] },
	3: { width: 3, height: 2, cells: [[0, 0, 2], [2, 0, 1], [2, 1, 1]] },
	2: { width: 2, height: 1, cells: [[0, 0, 1], [1, 0, 1]] },
	1: { width: 1, height: 1, cells: [[0, 0, 1]] },
};

// ─── Template validation ─────────────────────────────────────────────────────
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

// ─── Dev template check ──────────────────────────────────────────────────────
declare const __DEV__: boolean | undefined;
if (typeof __DEV__ !== "undefined" && __DEV__) {
	for (const [count, template] of Object.entries(TEMPLATES)) {
		const errors = validateTemplate(template);
		if (template.cells.length !== Number(count) || errors.length > 0) {
			throw new Error(`Invalid Fibonacci template ${count}: ${errors.join(", ") || "wrong cell count"}`);
		}
	}
}

// ─── Layout maths ────────────────────────────────────────────────────────────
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

		blockTop += Math.round(template.height * unit);
	}

	return { items, height: blockTop };
}

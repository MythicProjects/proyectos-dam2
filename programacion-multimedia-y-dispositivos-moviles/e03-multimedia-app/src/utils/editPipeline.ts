import type { AspectRatio, CropRect, EditOperation, Size } from "@/types/edit";
import type { ImageManipulatorContext } from "expo-image-manipulator";

// ─── Size maths ──────────────────────────────────────────────────────────────
function scaledHeight(size: Size, width: number): number {
	return Math.max(1, Math.round((size.height * width) / size.width));
}

function sizeAfterOperation(size: Size, op: EditOperation): Size {
	switch (op.type) {
		case "resize":
			return { width: op.width, height: scaledHeight(size, op.width) };
		case "crop": {
			const rect = getCropRect(size, op.ratio);
			return { width: rect.width, height: rect.height };
		}
		case "rotate":
			return { width: size.height, height: size.width };
		case "flip":
			return size;
	}
}

export function getSizeAfter(original: Size, ops: readonly EditOperation[]): Size {
	return ops.reduce(sizeAfterOperation, { width: original.width, height: original.height });
}

// ─── Crop maths ──────────────────────────────────────────────────────────────
export function getCropRect(size: Size, ratio: AspectRatio): CropRect {
	const target = ratio.w / ratio.h;
	let width = size.width;
	let height = Math.floor(width / target);
	if (height > size.height) {
		height = size.height;
		width = Math.floor(height * target);
	}
	width = Math.max(1, Math.min(width, size.width));
	height = Math.max(1, Math.min(height, size.height));

	return {
		originX: Math.floor((size.width - width) / 2),
		originY: Math.floor((size.height - height) / 2),
		width,
		height,
	};
}

// ─── Apply operations ────────────────────────────────────────────────────────
export function applyOperations(
	context: ImageManipulatorContext,
	original: Size,
	ops: readonly EditOperation[],
): ImageManipulatorContext {
	let size: Size = { width: original.width, height: original.height };

	for (const op of ops) {
		switch (op.type) {
			case "resize":
				context.resize({ width: op.width, height: scaledHeight(size, op.width) });
				break;
			case "crop":
				context.crop(getCropRect(size, op.ratio));
				break;
			case "rotate":
				context.rotate(op.degrees);
				break;
			case "flip":
				context.flip(op.axis);
				break;
		}
		size = sizeAfterOperation(size, op);
	}

	return context;
}

// ─── Operation labels ────────────────────────────────────────────────────────
export function describeOperation(op: EditOperation): string {
	switch (op.type) {
		case "resize":
			return `Resize to ${op.width} px wide`;
		case "crop":
			return `Crop ${op.ratio.label}`;
		case "rotate":
			return `Rotate ${op.degrees}°`;
		case "flip":
			return op.axis === "horizontal" ? "Flip horizontal" : "Flip vertical";
	}
}

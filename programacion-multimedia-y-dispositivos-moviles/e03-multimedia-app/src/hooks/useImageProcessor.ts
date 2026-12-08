import type { ImageFormat, ImageItem, ProcessedImage } from "@/types/media";
import { getFileSized } from "@/utils/file";
import { ImageManipulator, type ImageManipulatorContext, SaveFormat } from "expo-image-manipulator";
import { useState } from "react";

// ─── Constants ───────────────────────────────────────────────────────────────
const SAVE_FORMAT: Record<ImageFormat, SaveFormat> = {
	jpeg: SaveFormat.JPEG,
	png: SaveFormat.PNG,
	webp: SaveFormat.WEBP,
};

export const MIME_TYPES: Record<ImageFormat, string> = {
	jpeg: "image/jpeg",
	png: "image/png",
	webp: "image/webp",
};

export const LAB_WIDTHS = [1600, 800, 400];
const LAB_ENCODINGS: { format: ImageFormat; compress: number }[] = [
	{ format: "jpeg", compress: 0.8 },
	{ format: "jpeg", compress: 0.4 },
	{ format: "webp", compress: 0.6 },
];

// ─── Types ───────────────────────────────────────────────────────────────────
export type ProcessOptions = {
	transform: (context: ImageManipulatorContext) => void;
	format: ImageFormat;
	compress?: number;
	label: string;
};

export type FormatLabOptions = {
	transform?: (context: ImageManipulatorContext) => void;
	width: number;
};

// ─── Errors ──────────────────────────────────────────────────────────────────
export function getErrorMessage(e: unknown) {
	return e instanceof Error ? e.message : "Unknown processing error";
}

// ─── Render and save ─────────────────────────────────────────────────────────
let counter = 0;
const nextId = () => `${Date.now()}-${counter++}`;

export async function renderAndSave(
	image: Pick<ImageItem, "uri">,
	{ transform, format, compress = 1, label }: ProcessOptions,
): Promise<ProcessedImage> {
	const context = ImageManipulator.manipulate(image.uri);
	transform(context);
	const rendered = await context.renderAsync();
	const saved = await rendered.saveAsync({ format: SAVE_FORMAT[format], compress });
	return {
		id: nextId(),
		uri: saved.uri,
		width: saved.width,
		height: saved.height,
		format,
		compress,
		sizeKB: getFileSized(saved.uri),
		label,
	};
}

// ─── Format lab hook ─────────────────────────────────────────────────────────
export function useImageProcessor(source: ImageItem | null) {
	// ─── State ───────────────────────────────────────────────────────────────────
	const [processing, setProcessing] = useState(false);
	const [results, setResults] = useState<ProcessedImage[]>([]);
	const [error, setError] = useState<string | null>(null);

	// ─── Actions ─────────────────────────────────────────────────────────────────
	async function runFormatLab({ transform, width: sourceWidth }: FormatLabOptions) {
		if (!source || processing) return;
		setProcessing(true);
		setError(null);
		setResults([]);
		try {
			const widths = LAB_WIDTHS.filter((width) => width < sourceWidth);
			if (widths.length === 0) {
				setError(`Image is only ${sourceWidth} px wide; nothing to compare.`);
				return;
			}
			for (const width of widths) {
				for (const { format, compress } of LAB_ENCODINGS) {
					const result = await renderAndSave(source, {
						transform: (context) => {
							transform?.(context);
							context.resize({ width });
						},
						format,
						compress,
						label: `${width} px · ${format.toUpperCase()} ${compress}`,
					});
					setResults((previous) => [...previous, result]);
				}
			}
		} catch (e) {
			setError(getErrorMessage(e));
		} finally {
			setProcessing(false);
		}
	}

	function clearResults() {
		setResults([]);
		setError(null);
	}

	// ─── Return ──────────────────────────────────────────────────────────────────
	return { processing, results, error, runFormatLab, clearResults };
}

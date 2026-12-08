import { getErrorMessage, MIME_TYPES, renderAndSave } from "@/hooks/useImageProcessor";
import type { EditOperation, EditPreview, OutputFormat } from "@/types/edit";
import type { ImageFormat, ImageItem, MediaItem } from "@/types/media";
import { applyOperations, describeOperation, getSizeAfter } from "@/utils/editPipeline";
import { getFileBytes, getFileSized } from "@/utils/file";
import { toKB } from "@/utils/format";
import { toImageItem } from "@/utils/media";
import { useEffect, useRef, useState } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────
type Options = {
	image: ImageItem;
	onSave: (items: MediaItem[]) => MediaItem[];
	onDone: () => void;
};

// ─── Constants ───────────────────────────────────────────────────────────────
const SAVED_MESSAGE_MS = 1800;
const DEFAULT_COMPRESS = 0.8;

const FORMAT_BY_MIME: Record<string, ImageFormat> = {
	"image/jpeg": "jpeg",
	"image/jpg": "jpeg",
	"image/png": "png",
	"image/webp": "webp",
};

// ─── Saved result ────────────────────────────────────────────────────────────
export type SavedResult = {
	width: number;
	height: number;
	format: ImageFormat;
	sizeKB: number | null;
};

export function useImageEditor({ image, onSave, onDone }: Options) {
	// ─── State ───────────────────────────────────────────────────────────────────
	const originalFormat = FORMAT_BY_MIME[image.mimeType ?? ""] ?? null;

	const [originalPreview] = useState<EditPreview>(() => ({
		uri: image.uri,
		width: image.width,
		height: image.height,
		sizeKB: image.fileSize != null ? toKB(image.fileSize) : getFileSized(image.uri),
	}));

	const [operations, setOperations] = useState<EditOperation[]>([]);
	const [output, setOutput] = useState<OutputFormat>({
		format: originalFormat ?? "jpeg",
		compress: DEFAULT_COMPRESS,
	});
	const [preview, setPreview] = useState<EditPreview>(originalPreview);
	const [rendering, setRendering] = useState(false);
	const [saving, setSaving] = useState(false);
	const [saved, setSaved] = useState<SavedResult | null>(null);
	const [error, setError] = useState<string | null>(null);

	// ─── Refs ────────────────────────────────────────────────────────────────────
	const latestOps = useRef<EditOperation[]>([]);
	const renderedOps = useRef<EditOperation[]>([]);
	const renderLoopRunning = useRef(false);

	// ─── Effects ─────────────────────────────────────────────────────────────────
	useEffect(() => {
		if (!saved) return;
		const timer = setTimeout(onDone, SAVED_MESSAGE_MS);
		return () => clearTimeout(timer);
	}, [saved, onDone]);

	// ─── Actions ─────────────────────────────────────────────────────────────────
	async function renderLatest() {
		if (renderLoopRunning.current) return;
		renderLoopRunning.current = true;
		setRendering(true);
		try {
			for (;;) {
				const ops = latestOps.current;
				try {
					const next =
						ops.length === 0
							? originalPreview
							: await renderAndSave(image, {
									transform: (context) => applyOperations(context, image, ops),
									format: "jpeg",
									compress: 1,
									label: "Preview",
								});
					if (latestOps.current === ops) {
						renderedOps.current = ops;
						setPreview({ uri: next.uri, width: next.width, height: next.height, sizeKB: next.sizeKB });
					}
				} catch (e) {
					if (latestOps.current === ops) {
						const failed = ops[ops.length - 1];
						const rollback = renderedOps.current;
						latestOps.current = rollback;
						setOperations(rollback);
						setError(
							`${failed ? `${describeOperation(failed)} failed` : "Preview failed"}: ${getErrorMessage(e)}`,
						);
						break;
					}
				}
				if (latestOps.current === ops) break;
			}
		} finally {
			renderLoopRunning.current = false;
			setRendering(false);
		}
	}

	function commit(next: EditOperation[]) {
		latestOps.current = next;
		setOperations(next);
		setError(null);
		void renderLatest();
	}

	function apply(op: EditOperation) {
		if (saving || saved) return;
		if (op.type === "resize") {
			const { width } = getSizeAfter(image, latestOps.current);
			if (op.width >= width) {
				setError(`Image is already ${width} px wide; resizing to ${op.width} px would upscale it.`);
				return;
			}
		}
		commit([...latestOps.current, op]);
	}

	function undo() {
		if (saving || saved || latestOps.current.length === 0) return;
		commit(latestOps.current.slice(0, -1));
	}

	function revert() {
		if (saving || saved || latestOps.current.length === 0) return;
		commit([]);
	}

	// ─── Derived values ──────────────────────────────────────────────────────────
	const canSave = operations.length > 0 || output.format !== originalFormat;
	const hasChanges =
		operations.length > 0 ||
		output.format !== (originalFormat ?? "jpeg") ||
		output.compress !== DEFAULT_COMPRESS;

	// ─── Save ────────────────────────────────────────────────────────────────────
	async function save() {
		if (!canSave || saving || saved || rendering) return;
		setSaving(true);
		setError(null);
		try {
			const ops = latestOps.current;
			const result = await renderAndSave(image, {
				transform: (context) => applyOperations(context, image, ops),
				format: output.format,
				compress: output.compress,
				label: "Save",
			});
			// The copy keeps the date of the original photo (not Date.now()): the chest
			// sorts by createdAt, so the edit lands next to the photo it comes from
			// instead of jumping to the top as if it had been taken today.
			const newImage = toImageItem(
				{
					uri: result.uri,
					width: result.width,
					height: result.height,
					mimeType: MIME_TYPES[output.format],
					fileSize: getFileBytes(result.uri),
				},
				image.createdAt,
			);
			const [persisted] = onSave([newImage]);
			if (!persisted) throw new Error("Could not copy the image into the gallery.");
			setSaved({
				width: result.width,
				height: result.height,
				format: output.format,
				sizeKB: getFileSized(persisted.uri) ?? result.sizeKB,
			});
		} catch (e) {
			setError(`Save failed: ${getErrorMessage(e)}`);
		} finally {
			setSaving(false);
		}
	}

	// ─── Return ──────────────────────────────────────────────────────────────────
	return {
		original: originalPreview,
		originalType: image.mimeType,
		operations,
		output,
		setOutput,
		preview,
		size: getSizeAfter(image, operations),
		rendering,
		saving,
		saved,
		error,
		busy: rendering || saving || saved != null,
		canUndo: operations.length > 0,
		canSave,
		hasChanges,
		apply,
		undo,
		revert,
		save,
	};
}

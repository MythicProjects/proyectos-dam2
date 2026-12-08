import CropPanel from "@/components/editor/CropPanel";
import EditorActions from "@/components/editor/EditorActions";
import EditorMessage from "@/components/editor/EditorMessage";
import EditorPreview from "@/components/editor/EditorPreview";
import EditorToolbar, { type EditorPanel } from "@/components/editor/EditorToolbar";
import FormatLabPanel from "@/components/editor/FormatLabPanel";
import FormatPanel from "@/components/editor/FormatPanel";
import InfoPanel from "@/components/editor/InfoPanel";
import ResizePanel from "@/components/editor/ResizePanel";
import FloatingPanel from "@/components/ui/FloatingPanel";
import ThumbDock from "@/components/ui/ThumbDock";
import Window from "@/components/ui/Window";
import { useImageEditor } from "@/hooks/useImageEditor";
import { useImageProcessor } from "@/hooks/useImageProcessor";
import { theme } from "@/theme";
import type { EditOperation } from "@/types/edit";
import type { ImageItem, MediaItem } from "@/types/media";
import { applyOperations } from "@/utils/editPipeline";
import { formatCellDate } from "@/utils/format";
import { useState } from "react";
import { Alert, Modal, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	image: ImageItem;
	onClose: () => void;
	onSave: (items: MediaItem[]) => MediaItem[];
};

// ─── Constants ───────────────────────────────────────────────────────────────
const PANEL_TITLES: Record<EditorPanel, string> = {
	info: "Info",
	format: "Output format",
	resize: "Resize",
	crop: "Crop",
	lab: "Format lab",
};

// ─── Component ───────────────────────────────────────────────────────────────
export default function ImageEditorScreen({ image, onClose, onSave }: Props) {
	// ─── State ───────────────────────────────────────────────────────────────────
	const insets = useSafeAreaInsets();
	const editor = useImageEditor({ image, onSave, onDone: onClose });
	const lab = useImageProcessor(image);
	const [panel, setPanel] = useState<EditorPanel | null>(null);

	// ─── Derived values ──────────────────────────────────────────────────────────
	const busy = editor.busy || lab.processing;

	// ─── Handlers ────────────────────────────────────────────────────────────────
	function edit(change: () => void) {
		lab.clearResults();
		change();
	}
	const apply = (op: EditOperation) => edit(() => editor.apply(op));

	function togglePanel(next: EditorPanel) {
		setPanel((current) => (current === next ? null : next));
	}

	function requestClose() {
		if (editor.saving || lab.processing) return;
		if (!editor.hasChanges || editor.saved) {
			onClose();
			return;
		}
		Alert.alert("Discard changes?", "Your edits have not been saved.", [
			{ text: "Cancel", style: "cancel" },
			{ text: "Discard", style: "destructive", onPress: onClose },
		]);
	}

	function runLab() {
		const ops = editor.operations;
		lab.runFormatLab({
			transform: (context) => applyOperations(context, image, ops),
			width: editor.size.width,
		});
	}

	// ─── Status message ──────────────────────────────────────────────────────────
	const message = editor.saved
		? {
				tone: "accent" as const,
				text: `Saved as new image: ${editor.saved.width} × ${editor.saved.height} px · ${editor.saved.format.toUpperCase()} · ${editor.saved.sizeKB ?? "?"} KB`,
			}
		: editor.error
			? { tone: "danger" as const, text: editor.error }
			: null;

	// ─── Panel content ───────────────────────────────────────────────────────────
	function renderPanel(open: EditorPanel) {
		switch (open) {
			case "info":
				return (
					<InfoPanel
						original={editor.original}
						originalType={editor.originalType}
						preview={editor.preview}
						output={editor.output}
						operations={editor.operations}
					/>
				);
			case "format":
				return <FormatPanel output={editor.output} onChange={editor.setOutput} disabled={busy} />;
			case "resize":
				return <ResizePanel size={editor.size} onApply={apply} disabled={busy} />;
			case "crop":
				return <CropPanel size={editor.size} onApply={apply} disabled={busy} />;
			case "lab":
				return (
					<FormatLabPanel
						size={editor.size}
						results={lab.results}
						running={lab.processing}
						error={lab.error}
						onRun={runLab}
						disabled={busy}
					/>
				);
		}
	}

	// ─── Render ──────────────────────────────────────────────────────────────────
	return (
		/* Full-screen editor modal */
		<Modal
			visible
			animationType="slide"
			presentationStyle="fullScreen"
			statusBarTranslucent
			navigationBarTranslucent
			onRequestClose={requestClose}
		>
			{/* Editor layout: preview on top, every control in the ThumbDock below */}
			<View style={[styles.container, { paddingTop: insets.top }]}>
				{/* Preview area, with the open panel and the message on top */}
				<View style={styles.stage}>
					{/* Large image preview */}
					<EditorPreview preview={editor.preview} loading={editor.rendering || editor.saving} />
					{/* Tool panel (when one is open), right above the two windows of the dock */}
					{panel && (
						<FloatingPanel title={PANEL_TITLES[panel]} onClose={() => setPanel(null)}>
							{renderPanel(panel)}
						</FloatingPanel>
					)}
					{/* Status message (errors, save result) */}
					{message && <EditorMessage text={message.text} tone={message.tone} />}
				</View>

				{/* Thumb zone: actions window and tools window */}
				<ThumbDock>
					{/* Home (asks before discarding changes), undo, revert, save */}
					<EditorActions
						title={formatCellDate(image.createdAt)}
						onHome={requestClose}
						onUndo={() => edit(editor.undo)}
						onRevert={() => edit(editor.revert)}
						onSave={editor.save}
						canUndo={editor.canUndo}
						canSave={editor.canSave}
						disabled={busy}
					/>
					{/* Tools, scrolling sideways */}
					<Window title="edit" color={theme.colors.aqua} style={styles.toolsBody}>
						<EditorToolbar
							activePanel={panel}
							onTogglePanel={togglePanel}
							onRotate={() => apply({ type: "rotate", degrees: 90 })}
							onFlip={(axis) => apply({ type: "flip", axis })}
							disabled={busy}
						/>
					</Window>
				</ThumbDock>
			</View>
		</Modal>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: theme.colors.background,
	},
	stage: {
		flex: 1,
		marginBottom: theme.spacing.md,
	},
	// The toolbar brings its own padding, so the strip scrolls edge to edge.
	toolsBody: {
		padding: 0,
	},
});

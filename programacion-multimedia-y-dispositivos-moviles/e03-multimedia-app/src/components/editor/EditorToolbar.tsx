import Button from "@/components/ui/Button";
import { theme } from "@/theme";
import { ScrollView, StyleSheet } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
export type EditorPanel = "info" | "format" | "resize" | "crop" | "lab";

type Props = {
	activePanel: EditorPanel | null;
	onTogglePanel: (panel: EditorPanel) => void;
	onRotate: () => void;
	onFlip: (axis: "horizontal" | "vertical") => void;
	disabled: boolean;
};

type Tool =
	| { kind: "panel"; label: string; panel: EditorPanel }
	| { kind: "action"; label: string; run: (props: Props) => void };

// ─── Constants ───────────────────────────────────────────────────────────────
const TOOLS: Tool[] = [
	{ kind: "panel", label: "Info", panel: "info" },
	{ kind: "panel", label: "Format", panel: "format" },
	{ kind: "panel", label: "Resize", panel: "resize" },
	{ kind: "panel", label: "Crop", panel: "crop" },
	{ kind: "action", label: "Rotate 90", run: (p) => p.onRotate() },
	{ kind: "action", label: "Flip H", run: (p) => p.onFlip("horizontal") },
	{ kind: "action", label: "Flip V", run: (p) => p.onFlip("vertical") },
	{ kind: "panel", label: "Format lab", panel: "lab" },
];

// ─── Component ───────────────────────────────────────────────────────────────
export default function EditorToolbar(props: Props) {
	const { activePanel, onTogglePanel, disabled } = props;

	return (
		/* Horizontal tool strip (scrolls sideways: it does not fit in one row) */
		<ScrollView
			horizontal
			showsHorizontalScrollIndicator={false}
			style={styles.scroll}
			contentContainerStyle={styles.content}
		>
			{/* Tool buttons */}
			{TOOLS.map((tool) => {
				const active = tool.kind === "panel" && tool.panel === activePanel;
				return (
					<Button
						key={tool.label}
						label={tool.label}
						variant={active ? "accent" : "default"}
						disabled={disabled}
						accessibilityState={tool.kind === "panel" ? { expanded: active } : undefined}
						onPress={() => (tool.kind === "panel" ? onTogglePanel(tool.panel) : tool.run(props))}
					/>
				);
			})}
		</ScrollView>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	scroll: {
		flexGrow: 0,
	},
	// The padding of the window body lives here, so the strip scrolls up to the border.
	content: {
		gap: theme.spacing.sm,
		padding: theme.spacing.md,
	},
});

import { theme } from "@/theme";
import type { ReactNode } from "react";
import { Pressable, StyleSheet } from "react-native";
import Window from "./Window";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	title: string;
	onClose: () => void;
	children: ReactNode;
	color?: string;
};

// ─── Component ───────────────────────────────────────────────────────────────
// Window that floats over the content, anchored at the bottom of its parent:
// the parent is the area just above the ThumbDock, so the panel opens right
// above the controls (editor tools, Info of the players).
export default function FloatingPanel({ title, onClose, children, color = theme.colors.aqua }: Props) {
	return (
		<>
			{/* Invisible layer over the content: a tap outside the panel closes it */}
			<Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel="Cerrar panel" />
			{/* The panel itself */}
			<Window title={title} color={color} containerStyle={styles.panel} style={styles.body}>
				{children}
			</Window>
		</>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	panel: {
		position: "absolute",
		left: theme.spacing.lg,
		right: theme.spacing.lg,
		bottom: 0,
		maxHeight: "75%",
	},
	body: {
		// Lets long content (Info, Format lab, other notes) shrink and scroll inside the max height.
		flexShrink: 1,
		gap: theme.spacing.sm,
	},
});

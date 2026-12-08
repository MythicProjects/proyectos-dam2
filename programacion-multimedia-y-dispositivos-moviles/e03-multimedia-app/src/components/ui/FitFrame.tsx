import { theme } from "@/theme";
import { useState, type ReactNode } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Size = { width: number; height: number };

type Props = {
	// width / height of the picture or video inside.
	aspectRatio: number;
	children: ReactNode;
};

// ─── Constants ───────────────────────────────────────────────────────────────
// Border on both sides: the content gets the space left inside it.
const BORDERS = theme.borders.regular * 2;

// ─── Helpers ─────────────────────────────────────────────────────────────────
// Biggest size with this ratio that fits in the box (like resizeMode "contain").
export function containSize(box: Size, ratio: number): Size {
	const width = Math.max(Math.min(box.width, box.height * ratio), 0);
	return { width, height: width / ratio };
}

// ─── Component ───────────────────────────────────────────────────────────────
// Takes all the free space (flex: 1), measures it with onLayout and draws an ink
// frame exactly as big as the content, centered on both axes: no colored bands
// around a photo or video. The space left over keeps the screen background.
export default function FitFrame({ aspectRatio, children }: Props) {
	const [box, setBox] = useState<Size | null>(null);

	function onLayout(event: LayoutChangeEvent) {
		const { width, height } = event.nativeEvent.layout;
		setBox({ width, height });
	}

	// Until the first measure there is no size yet, so nothing is drawn.
	const inner = box ? containSize({ width: box.width - BORDERS, height: box.height - BORDERS }, aspectRatio) : null;

	return (
		/* Free space */
		<View style={styles.area} onLayout={onLayout}>
			{/* Frame sized to the content */}
			{inner && <View style={[styles.frame, { width: inner.width + BORDERS, height: inner.height + BORDERS }]}>{children}</View>}
		</View>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	area: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
	},
	frame: {
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.sm,
		overflow: "hidden",
	},
});

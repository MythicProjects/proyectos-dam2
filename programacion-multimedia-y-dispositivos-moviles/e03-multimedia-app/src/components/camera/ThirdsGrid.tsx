import { theme } from "@/theme";
import { StyleSheet, View } from "react-native";

// ─── Constants ───────────────────────────────────────────────────────────────
const DASHES = 24;
const THICKNESS = 1;

// ─── Dashed line ─────────────────────────────────────────────────────────────
// A row (or column) of small Views with gaps between them. Dashed borders on a
// single side are unreliable on Android, so the dashes are drawn by hand.
function DashedLine({ vertical, position }: { vertical: boolean; position: `${number}%` }) {
	return (
		<View style={[vertical ? styles.vertical : styles.horizontal, vertical ? { left: position } : { top: position }]}>
			{Array.from({ length: DASHES }, (_, index) => (
				<View key={index} style={styles.dash} />
			))}
		</View>
	);
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function ThirdsGrid() {
	return (
		/* Two vertical and two horizontal dashed lines; touches pass through to the camera */
		<View style={StyleSheet.absoluteFill} pointerEvents="none">
			<DashedLine vertical position="33.33%" />
			<DashedLine vertical position="66.66%" />
			<DashedLine vertical={false} position="33.33%" />
			<DashedLine vertical={false} position="66.66%" />
		</View>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	vertical: {
		position: "absolute",
		top: 0,
		bottom: 0,
		width: THICKNESS,
		// Dash and gap share the length equally.
		justifyContent: "space-evenly",
	},
	horizontal: {
		position: "absolute",
		left: 0,
		right: 0,
		height: THICKNESS,
		flexDirection: "row",
		justifyContent: "space-evenly",
	},
	dash: {
		flexBasis: `${50 / DASHES}%`,
		flexGrow: 0,
		minWidth: THICKNESS,
		minHeight: THICKNESS,
		backgroundColor: theme.colors.background,
	},
});

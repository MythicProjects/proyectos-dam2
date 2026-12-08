import { theme } from "@/theme";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	// 0 to 1.
	progress: number;
	style?: StyleProp<ViewStyle>;
};

// ─── Constants ───────────────────────────────────────────────────────────────
const TRACK_HEIGHT = 12;
const HANDLE_WIDTH = 10;
const HANDLE_HEIGHT = 22;

// ─── Component ───────────────────────────────────────────────────────────────
// Retro slider look, display only: it shows the progress but cannot be dragged.
export default function ProgressBar({ progress, style }: Props) {
	const percent = `${Math.min(Math.max(progress, 0), 1) * 100}%` as const;

	return (
		/* Row tall enough for the handle */
		<View
			style={[styles.container, style]}
			accessibilityRole="progressbar"
			accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
		>
			{/* Track with the played part in teal */}
			<View style={styles.track}>
				<View style={[styles.fill, { width: percent }]} />
			</View>
			{/* Rectangular handle, centered on the current position */}
			<View style={[styles.handle, { left: percent }]} />
		</View>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	container: {
		height: HANDLE_HEIGHT,
		justifyContent: "center",
		// Room so the handle does not stick out at both ends.
		marginHorizontal: HANDLE_WIDTH / 2,
	},
	track: {
		height: TRACK_HEIGHT,
		backgroundColor: theme.colors.background,
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.xs,
		overflow: "hidden",
	},
	fill: {
		height: "100%",
		backgroundColor: theme.colors.teal,
	},
	handle: {
		position: "absolute",
		top: 0,
		width: HANDLE_WIDTH,
		height: HANDLE_HEIGHT,
		marginLeft: -HANDLE_WIDTH / 2,
		backgroundColor: theme.colors.aqua,
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.xs,
	},
});

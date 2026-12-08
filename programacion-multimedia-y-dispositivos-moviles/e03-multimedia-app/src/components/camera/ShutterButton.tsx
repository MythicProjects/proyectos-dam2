import HardShadow, { pressedShift } from "@/components/ui/HardShadow";
import { theme } from "@/theme";
import type { CameraMode } from "expo-camera";
import { Pressable, StyleSheet, View } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	mode: CameraMode;
	recording: boolean;
	disabled: boolean;
	onPress: () => void;
};

// ─── Constants ───────────────────────────────────────────────────────────────
const SIZE = 76;
const RADIUS = 10;
const SHADOW = theme.shadows.lg;

// ─── Component ───────────────────────────────────────────────────────────────
export default function ShutterButton({ mode, recording, disabled, onPress }: Props) {
	const label = mode === "picture" ? "Take photo" : recording ? "Stop recording" : "Start recording";

	return (
		/* Square shutter with a big hard shadow (hidden while disabled) */
		<HardShadow offset={SHADOW} radius={RADIUS} hidden={disabled}>
			<Pressable
				onPress={onPress}
				disabled={disabled}
				style={({ pressed }) => [styles.face, pressed && pressedShift(SHADOW), disabled && styles.disabled]}
				accessibilityRole="button"
				accessibilityLabel={label}
			>
				{/* Photo: peach square · Video: red rounded square · Recording: small red square (stop) */}
				<View style={mode === "picture" ? styles.photo : recording ? styles.stop : styles.record} />
			</Pressable>
		</HardShadow>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	face: {
		width: SIZE,
		height: SIZE,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: theme.colors.background,
		borderWidth: theme.borders.thick,
		borderColor: theme.colors.ink,
		borderRadius: RADIUS,
	},
	disabled: {
		opacity: 0.5,
	},
	photo: {
		width: SIZE - 22,
		height: SIZE - 22,
		backgroundColor: theme.colors.peach,
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.sm,
	},
	record: {
		width: SIZE - 34,
		height: SIZE - 34,
		backgroundColor: theme.colors.red,
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.lg,
	},
	stop: {
		width: SIZE - 42,
		height: SIZE - 42,
		backgroundColor: theme.colors.red,
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.xs,
	},
});

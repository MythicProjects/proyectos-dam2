import { theme } from "@/theme";
import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	active: boolean;
};

// ─── Constants ───────────────────────────────────────────────────────────────
// Duration of each half of the beat (grow, then shrink). Change it to speed the pulse up or down.
export const PULSE_DURATION_MS = 600;
const DOT_SIZE = 14;

// ─── Component ───────────────────────────────────────────────────────────────
// Red dot with a halo that grows and fades while recording.
export default function RecordingPulse({ active }: Props) {
	// ─── State ───────────────────────────────────────────────────────────────────
	// One value from 0 to 1 drives both the scale and the opacity of the halo.
	// It is always the same object (React Native's usual pattern), so reading it in render is safe.
	// eslint-disable-next-line react-hooks/refs
	const progress = useRef(new Animated.Value(0)).current;

	// ─── Effects ─────────────────────────────────────────────────────────────────
	// Starts the loop when recording begins; the cleanup runs when it ends or the screen closes.
	useEffect(() => {
		if (!active) return;
		const pulse = Animated.loop(
			Animated.sequence([
				Animated.timing(progress, {
					toValue: 1,
					duration: PULSE_DURATION_MS,
					easing: Easing.out(Easing.quad),
					useNativeDriver: true,
				}),
				Animated.timing(progress, {
					toValue: 0,
					duration: PULSE_DURATION_MS,
					easing: Easing.in(Easing.quad),
					useNativeDriver: true,
				}),
			]),
		);
		pulse.start();
		return () => {
			pulse.stop();
			// Back to the resting state, so the next recording starts from a small halo.
			progress.setValue(0);
			console.log("Recording pulse animation finished");
		};
	}, [active, progress]);

	// ─── Animated values ─────────────────────────────────────────────────────────
	/* eslint-disable react-hooks/refs */
	const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [1, 1.6] });
	const opacity = progress.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] });
	/* eslint-enable react-hooks/refs */

	// ─── Render ──────────────────────────────────────────────────────────────────
	return (
		/* Halo behind the dot */
		<View style={styles.container}>
			<Animated.View style={[styles.circle, styles.halo, { opacity, transform: [{ scale }] }]} />
			<View style={styles.circle} />
		</View>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	container: {
		width: DOT_SIZE,
		height: DOT_SIZE,
	},
	// Retro "REC" dot: a red square with an ink border.
	circle: {
		width: DOT_SIZE,
		height: DOT_SIZE,
		borderRadius: theme.radius.xs,
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		backgroundColor: theme.colors.red,
	},
	halo: {
		position: "absolute",
	},
});

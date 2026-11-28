import { theme } from "@/theme";
import { withAlpha } from "@/theme/color";
import { memo, useEffect, useState } from "react";
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from "react-native";

type Blob = {
	/** Center, as a fraction of the window width / height. */
	x: number;
	y: number;
	/** Diameter, as a fraction of the window's longest side. */
	size: number;
	/** Drift direction per axis (-1..1), scaled by `aurora.driftDistance`. */
	driftX: number;
	driftY: number;
};

// Large and overlapping so the colors melt into each other. Kept away from the
// center a bit so the brightest overlaps rarely sit right under the content.
const BLOBS: readonly Blob[] = [
	{ x: 0.05, y: 0.08, size: 0.9, driftX: 1, driftY: 0.6 },
	{ x: 0.95, y: 0.32, size: 0.8, driftX: -0.8, driftY: 1 },
	{ x: 0.15, y: 0.72, size: 0.85, driftX: 0.7, driftY: -1 },
	{ x: 0.9, y: 0.95, size: 0.75, driftX: -1, driftY: -0.5 },
];

// Built once: native radial gradients fade each color to its own transparent
// version (not "transparent" black) so the edges do not turn grey.
const gradientStyles = theme.colors.aurora.map((color) => ({
	backgroundImage: `radial-gradient(circle closest-side, ${withAlpha(color, theme.aurora.opacity)} 0%, ${withAlpha(color, 0)} 100%)`,
}));

/**
 * Dark background with soft color blobs drawn as native radial gradients.
 * Render it once per screen, behind everything; it never takes touches.
 * Static by default; `theme.aurora.drift` enables a slow native-driven drift.
 */
function AuroraBackground() {
	const { width, height } = useWindowDimensions();
	const longest = Math.max(width, height);
	const drift = theme.aurora.drift;
	// One value drives every blob; created once.
	const [progress] = useState(() => new Animated.Value(0));

	useEffect(() => {
		if (!drift) return;

		const timing = (toValue: number) =>
			Animated.timing(progress, {
				toValue,
				duration: theme.aurora.driftDurationMs,
				easing: Easing.inOut(Easing.sin),
				useNativeDriver: true,
			});
		const loop = Animated.loop(Animated.sequence([timing(1), timing(0)]));
		loop.start();

		return () => loop.stop();
	}, [drift, progress]);

	return (
		<View style={styles.root} aria-hidden>
			{theme.colors.aurora.map((color, index) => {
				const blob = BLOBS[index % BLOBS.length];
				const size = longest * blob.size;
				const distance = theme.aurora.driftDistance;

				return (
					<Animated.View
						key={color}
						style={[
							styles.blob,
							gradientStyles[index],
							{
								left: blob.x * width - size / 2,
								top: blob.y * height - size / 2,
								width: size,
								height: size,
							},
							drift && {
								transform: [
									{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [0, blob.driftX * distance] }) },
									{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, blob.driftY * distance] }) },
								],
							},
						]}
					/>
				);
			})}
		</View>
	);
}

export default memo(AuroraBackground);

const styles = StyleSheet.create({
	root: {
		...StyleSheet.absoluteFill,
		backgroundColor: theme.colors.background,
		overflow: "hidden",
		pointerEvents: "none",
	},
	blob: {
		position: "absolute",
	},
});

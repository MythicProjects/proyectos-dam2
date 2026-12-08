import FitFrame from "@/components/ui/FitFrame";
import Surface from "@/components/ui/Surface";
import { theme } from "@/theme";
import type { EditPreview } from "@/types/edit";
import { useEffect, useRef } from "react";
import { ActivityIndicator, Animated, Easing, Image, StyleSheet, View } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	preview: EditPreview;
	loading: boolean;
};

// ─── Constants ───────────────────────────────────────────────────────────────
// Duration of the fade + scale shown each time the preview changes.
export const PREVIEW_FADE_MS = 300;

// ─── Component ───────────────────────────────────────────────────────────────
export default function EditorPreview({ preview, loading }: Props) {
	// ─── State ───────────────────────────────────────────────────────────────────
	// One value from 0 to 1 drives both the opacity and the scale of the image.
	// It starts at 1 so the original shows at once when the editor opens.
	// eslint-disable-next-line react-hooks/refs
	const progress = useRef(new Animated.Value(1)).current;
	// The uri the editor opened with, and whether the preview has changed since then.
	const initialUri = useRef(preview.uri);
	const hasChanged = useRef(false);

	// ─── Effects ─────────────────────────────────────────────────────────────────
	// Fades and scales the image in every time the preview gets a new uri.
	useEffect(() => {
		// The untouched original is not animated on opening: the Modal already slides in,
		// and a second animation would only delay the first look at the photo.
		// Once something has changed, going back to the original (Revert) does animate.
		if (!hasChanged.current && preview.uri === initialUri.current) return;
		hasChanged.current = true;

		progress.setValue(0);
		const fadeIn = Animated.timing(progress, {
			toValue: 1,
			duration: PREVIEW_FADE_MS,
			easing: Easing.out(Easing.cubic),
			useNativeDriver: true,
		});
		fadeIn.start(({ finished }) => {
			console.log(`Preview fade ${finished ? "finished" : "interrupted"}`);
		});
		// A newer preview (or closing the editor) stops the running animation.
		return () => fadeIn.stop();
	}, [preview.uri, progress]);

	// ─── Animated values ─────────────────────────────────────────────────────────
	/* eslint-disable react-hooks/refs */
	const opacity = progress.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
	const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] });
	/* eslint-enable react-hooks/refs */

	// ─── Render ──────────────────────────────────────────────────────────────────
	return (
		/* Preview area */
		<View style={styles.container}>
			{/* Whole image, centered; the frame is as big as the image (landscape, portrait or square) */}
			<FitFrame aspectRatio={preview.width / preview.height}>
				{/* Fade + scale wrapper; the transform runs on the native driver */}
				<Animated.View style={[styles.image, { opacity, transform: [{ scale }] }]}>
					<Image
						source={{ uri: preview.uri }}
						style={styles.image}
						resizeMode="contain"
						accessibilityLabel="Edited image preview"
						accessibilityIgnoresInvertColors
					/>
				</Animated.View>
			</FitFrame>
			{/* Spinner while rendering */}
			{loading && (
				<View style={styles.loadingLayer} pointerEvents="none">
					<Surface padding="md" shadow="sm" color={theme.colors.background}>
						<ActivityIndicator color={theme.colors.teal} size="large" />
					</Surface>
				</View>
			)}
		</View>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	container: {
		flex: 1,
		padding: theme.spacing.lg,
	},
	// Fills the frame (wrapper and image), which already has the image's proportions.
	image: {
		flex: 1,
	},
	loadingLayer: {
		...StyleSheet.absoluteFill,
		alignItems: "center",
		justifyContent: "center",
	},
});

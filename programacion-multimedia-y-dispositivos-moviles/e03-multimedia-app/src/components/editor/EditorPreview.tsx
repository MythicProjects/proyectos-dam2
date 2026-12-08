import FitFrame from "@/components/ui/FitFrame";
import Surface from "@/components/ui/Surface";
import { theme } from "@/theme";
import type { EditPreview } from "@/types/edit";
import { ActivityIndicator, Image, StyleSheet, View } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	preview: EditPreview;
	loading: boolean;
};

// ─── Component ───────────────────────────────────────────────────────────────
export default function EditorPreview({ preview, loading }: Props) {
	return (
		/* Preview area */
		<View style={styles.container}>
			{/* Whole image, centered; the frame is as big as the image (landscape, portrait or square) */}
			<FitFrame aspectRatio={preview.width / preview.height}>
				<Image
					source={{ uri: preview.uri }}
					style={styles.image}
					resizeMode="contain"
					accessibilityLabel="Edited image preview"
					accessibilityIgnoresInvertColors
				/>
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
	// Fills the frame, which already has the image's proportions.
	image: {
		flex: 1,
	},
	loadingLayer: {
		...StyleSheet.absoluteFill,
		alignItems: "center",
		justifyContent: "center",
	},
});

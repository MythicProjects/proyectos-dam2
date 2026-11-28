import Button from "@/components/ui/Button";
import { theme } from "@/theme";
import type { GalleryImage } from "@/types/media";
import { StyleSheet, View } from "react-native";

type Props = {
	image: GalleryImage;
};

// Nothing to run yet: the buttons are disabled until F2 wires them.
const noop = () => {};

/**
 * Placeholder for F2 processing tools (expo-image-manipulator):
 * resize, crop and convert to JPEG / PNG / WebP.
 * Receives the image already so F2 only has to add the handlers.
 */
export default function ImageTools(_props: Props) {
	return (
		<View style={styles.container} accessibilityLabel="Image tools (coming soon)">
			<Button label="Resize" size="sm" onPress={noop} disabled />
			<Button label="Crop" size="sm" onPress={noop} disabled />
			<Button label="Convert" size="sm" onPress={noop} disabled />
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flexDirection: "row",
		justifyContent: "center",
		gap: theme.spacing.md,
	},
});

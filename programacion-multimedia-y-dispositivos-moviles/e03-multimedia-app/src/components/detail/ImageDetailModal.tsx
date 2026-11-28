import Surface from "@/components/ui/Surface";
import { theme } from "@/theme";
import type { GalleryImage } from "@/types/media";
import { Image, Modal, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ImageInfo from "./ImageInfo";
import ImageTools from "./ImageTools";

type Props = {
	image: GalleryImage | null;
	onClose: () => void;
};

const H_PADDING = theme.spacing.lg;
const CARD_PADDING = theme.spacing.lg;
// Vertical room kept for the tools row, the info card and breathing space.
const TOOLS_RESERVED = 160;

// Claiming the responder stops the touch from reaching the backdrop, so a tap
// on the content does not close the modal.
const blockTouch = () => true;

export default function ImageDetailModal({ image, onClose }: Props) {
	const { width, height } = useWindowDimensions();
	const insets = useSafeAreaInsets();

	// Fit the image inside the available box keeping its real proportion.
	const maxWidth = width - H_PADDING * 2 - CARD_PADDING * 2;
	const maxHeight = height - insets.top - insets.bottom - TOOLS_RESERVED - CARD_PADDING * 2;
	const ratio = image ? image.width / image.height : 1;
	const imageWidth = Math.min(maxWidth, maxHeight * ratio);

	return (
		<Modal
			visible={image != null}
			transparent
			animationType="fade"
			onRequestClose={onClose}
			statusBarTranslucent
		>
			<Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close details">
				{image && (
					<>
						<Surface
							variant="strong"
							radius="lg"
							padding="lg"
							elevation="floating"
							style={styles.content}
							onStartShouldSetResponder={blockTouch}
						>
							<Image
								source={{ uri: image.uri }}
								style={[styles.image, { width: imageWidth, aspectRatio: ratio }]}
								resizeMode="contain"
							/>
							<ImageTools image={image} />
						</Surface>

						<View
							style={[styles.info, { top: insets.top + theme.spacing.md }]}
							onStartShouldSetResponder={blockTouch}
						>
							<ImageInfo image={image} />
						</View>
					</>
				)}
			</Pressable>
		</Modal>
	);
}

const styles = StyleSheet.create({
	// Dims the gallery and aurora so the strong surface reads clearly.
	backdrop: {
		flex: 1,
		backgroundColor: theme.colors.overlay,
		alignItems: "center",
		justifyContent: "center",
		paddingHorizontal: H_PADDING,
	},
	content: {
		alignItems: "center",
		gap: theme.spacing.lg,
	},
	image: {
		borderRadius: theme.radius.md,
	},
	info: {
		position: "absolute",
		left: theme.spacing.md,
	},
});

import AppText from "@/components/ui/AppText";
import Surface from "@/components/ui/Surface";
import { theme } from "@/theme";
import type { GalleryImage } from "@/types/media";
import { toKB, toMegapixels } from "@/utils/format";
import { StyleSheet } from "react-native";

type Props = {
	image: GalleryImage;
};

export default function ImageInfo({ image }: Props) {
	return (
		<Surface variant="strong" radius="md" padding="sm" style={styles.card}>
			<AppText variant="caption">{`${image.width} x ${image.height} px`}</AppText>
			<AppText variant="caption" tone="secondary">
				Type: {image.mimeType ?? "unknown"}
			</AppText>
			<AppText variant="caption" tone="secondary">
				{toMegapixels(image.width, image.height)} MP
			</AppText>
			{image.fileSize != null && (
				<AppText variant="caption" tone="secondary">
					Size: {toKB(image.fileSize)} KB
				</AppText>
			)}
		</Surface>
	);
}

const styles = StyleSheet.create({
	card: {
		gap: theme.spacing.xs / 2,
	},
});

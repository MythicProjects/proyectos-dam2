import AppText from "@/components/ui/AppText";
import Surface from "@/components/ui/Surface";
import { theme } from "@/theme";
import type { GalleryImage } from "@/types/media";
import { StyleSheet, View } from "react-native";
import FibonacciBlock from "./FibonacciBlock";

type Props = {
	title: string;
	images: GalleryImage[];
	width: number;
	gap: number;
	onSelect: (id: string) => void;
};

export default function MonthSection({ title, images, width, gap, onSelect }: Props) {
	return (
		<View style={styles.section}>
			<Surface radius="full" padding="sm" style={styles.header}>
				<AppText variant="subtitle" style={styles.title} accessibilityRole="header">
					{title}
				</AppText>
			</Surface>
			<FibonacciBlock images={images} width={width} gap={gap} onSelect={onSelect} />
		</View>
	);
}

const styles = StyleSheet.create({
	section: {
		gap: theme.spacing.md,
	},
	header: {
		alignSelf: "flex-start",
		paddingHorizontal: theme.spacing.lg,
	},
	title: {
		textTransform: "capitalize",
	},
});

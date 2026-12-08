import Tag from "@/components/ui/Tag";
import { theme } from "@/theme";
import type { MediaItem } from "@/types/media";
import { StyleSheet, View } from "react-native";
import FibonacciBlock from "./FibonacciBlock";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	title: string;
	items: MediaItem[];
	width: number;
	gap: number;
	onPress: (id: string) => void;
	onLongPress: (id: string) => void;
	isSelected: (id: string) => boolean;
};

// ─── Component ───────────────────────────────────────────────────────────────
export default function MonthSection({ title, items, width, gap, onPress, onLongPress, isSelected }: Props) {
	return (
		/* Month section */
		<View style={styles.section}>
			{/* Month title as an uppercase tag */}
			<View accessibilityRole="header">
				<Tag label={title} />
			</View>
			{/* Memory mosaic */}
			<FibonacciBlock
				items={items}
				width={width}
				gap={gap}
				onPress={onPress}
				onLongPress={onLongPress}
				isSelected={isSelected}
			/>
		</View>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	section: {
		gap: theme.spacing.md,
	},
});

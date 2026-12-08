import AppText from "@/components/ui/AppText";
import Button from "@/components/ui/Button";
import { theme } from "@/theme";
import type { AspectRatio, EditOperation, Size } from "@/types/edit";
import { StyleSheet, View } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	size: Size;
	onApply: (op: EditOperation) => void;
	disabled: boolean;
};

// ─── Constants ───────────────────────────────────────────────────────────────
const RATIOS: AspectRatio[] = [
	{ label: "1:1", w: 1, h: 1 },
	{ label: "4:5", w: 4, h: 5 },
	{ label: "3:4", w: 3, h: 4 },
	{ label: "2:3", w: 2, h: 3 },
	{ label: "16:9", w: 16, h: 9 },
	{ label: "9:16", w: 9, h: 16 },
];

// ─── Component ───────────────────────────────────────────────────────────────
export default function CropPanel({ size, onApply, disabled }: Props) {
	return (
		/* Crop options */
		<View style={styles.container}>
			{/* Aspect ratio buttons */}
			<View style={styles.row}>
				{RATIOS.map((ratio) => (
					<Button
						key={ratio.label}
						label={ratio.label}
						size="sm"
						disabled={disabled}
						onPress={() => onApply({ type: "crop", ratio })}
					/>
				))}
			</View>
			{/* Current size hint */}
			<AppText variant="caption" tone="secondary">
				Largest centered crop inside the current {size.width} × {size.height} px.
			</AppText>
		</View>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	container: {
		gap: theme.spacing.sm,
	},
	row: {
		flexDirection: "row",
		flexWrap: "wrap",
		gap: theme.spacing.sm,
	},
});

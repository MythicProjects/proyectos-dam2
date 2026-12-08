import AppText from "@/components/ui/AppText";
import Button from "@/components/ui/Button";
import { theme } from "@/theme";
import type { EditOperation, Size } from "@/types/edit";
import { StyleSheet, View } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	size: Size;
	onApply: (op: EditOperation) => void;
	disabled: boolean;
};

// ─── Constants ───────────────────────────────────────────────────────────────
const WIDTHS = [1600, 1200, 800, 400];

// ─── Component ───────────────────────────────────────────────────────────────
export default function ResizePanel({ size, onApply, disabled }: Props) {
	return (
		/* Resize options */
		<View style={styles.container}>
			{/* Width buttons (larger ones disabled) */}
			<View style={styles.row}>
				{WIDTHS.map((width) => (
					<Button
						key={width}
						label={`${width} px`}
						size="sm"
						disabled={disabled || width >= size.width}
						onPress={() => onApply({ type: "resize", width })}
					/>
				))}
			</View>
			{/* Current width hint */}
			<AppText variant="caption" tone="secondary">
				Current width: {size.width} px. Larger widths are disabled (no upscaling).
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

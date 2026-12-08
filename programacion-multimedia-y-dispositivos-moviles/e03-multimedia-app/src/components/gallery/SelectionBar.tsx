import AppText from "@/components/ui/AppText";
import Button from "@/components/ui/Button";
import Surface from "@/components/ui/Surface";
import { theme } from "@/theme";
import { StyleSheet } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	count: number;
	onCancel: () => void;
	onDelete: () => void;
};

// ─── Component ───────────────────────────────────────────────────────────────
export default function SelectionBar({ count, onCancel, onDelete }: Props) {
	return (
		/* Selection bar: cancel, count, delete */
		<Surface shadow="md" padding="sm" style={styles.bar} containerStyle={styles.container}>
			<Button label="✕" size="sm" shape="square" onPress={onCancel} accessibilityLabel="Cancel selection" />
			<AppText variant="label" mono style={styles.count} accessibilityLiveRegion="polite">
				{count} selected
			</AppText>
			<Button
				label="Delete"
				size="sm"
				variant="accent"
				onPress={onDelete}
				accessibilityLabel={`Delete ${count} selected ${count === 1 ? "memory" : "memories"}`}
			/>
		</Surface>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	container: {
		marginHorizontal: theme.spacing.md,
		marginTop: theme.spacing.sm,
	},
	bar: {
		flexDirection: "row",
		alignItems: "center",
		gap: theme.spacing.md,
	},
	count: {
		flex: 1,
	},
});

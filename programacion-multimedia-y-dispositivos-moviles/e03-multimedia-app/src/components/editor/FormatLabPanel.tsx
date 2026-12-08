import AppText from "@/components/ui/AppText";
import Button from "@/components/ui/Button";
import { theme } from "@/theme";
import type { Size } from "@/types/edit";
import type { ProcessedImage } from "@/types/media";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	size: Size;
	results: ProcessedImage[];
	running: boolean;
	error: string | null;
	onRun: () => void;
	disabled: boolean;
};

// ─── Row component ───────────────────────────────────────────────────────────
function Row({ cells, header = false }: { cells: [string, string, string]; header?: boolean }) {
	return (
		/* Table row */
		<View style={styles.row}>
			{cells.map((cell, index) => (
				<AppText
					key={index}
					variant="caption"
					tone={header ? "secondary" : "primary"}
					style={index === 2 ? styles.kbCell : styles.cell}
				>
					{cell}
				</AppText>
			))}
		</View>
	);
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function FormatLabPanel({ size, results, running, error, onRun, disabled }: Props) {
	return (
		/* Format lab panel */
		<View style={styles.container}>
			{/* Header: size, spinner, run */}
			<View style={styles.header}>
				<AppText variant="caption" tone="secondary" style={styles.headerText}>
					Edited image: {size.width} × {size.height} px
				</AppText>
				{running && <ActivityIndicator color={theme.colors.teal} />}
				<Button label="Run" size="sm" variant="accent" onPress={onRun} disabled={disabled} />
			</View>

			{/* Error message */}
			{error && (
				<AppText variant="caption" tone="danger">
					{error}
				</AppText>
			)}

			{/* Results table (after a run) */}
			{results.length > 0 && (
				<>
					<Row header cells={["Format", "Resolution", "KB"]} />
					{/* Result rows */}
					<ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
						{results.map((result) => (
							<Row
								key={result.id}
								cells={[
									`${result.format.toUpperCase()} ${result.compress}`,
									`${result.width} × ${result.height}`,
									result.sizeKB == null ? "?" : String(result.sizeKB),
								]}
							/>
						))}
					</ScrollView>
				</>
			)}
		</View>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	container: {
		flexShrink: 1,
		gap: theme.spacing.sm,
	},
	header: {
		flexDirection: "row",
		alignItems: "center",
		gap: theme.spacing.sm,
	},
	headerText: {
		flex: 1,
	},
	list: {
		flexGrow: 0,
		flexShrink: 1,
	},
	listContent: {
		gap: theme.spacing.xs,
	},
	row: {
		flexDirection: "row",
		gap: theme.spacing.sm,
	},
	cell: {
		flex: 2,
	},
	kbCell: {
		flex: 1,
		textAlign: "right",
	},
});

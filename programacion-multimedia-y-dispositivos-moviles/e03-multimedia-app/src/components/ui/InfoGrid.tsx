import { theme } from "@/theme";
import { StyleSheet, View } from "react-native";
import AppText from "./AppText";

// ─── Types ───────────────────────────────────────────────────────────────────
export type InfoRow = {
	label: string;
	value: string;
};

type Props = {
	rows: InfoRow[];
};

// ─── Component ───────────────────────────────────────────────────────────────
// File card of the Info panels: label above, value below, in two columns.
export default function InfoGrid({ rows }: Props) {
	return (
		<View style={styles.grid}>
			{rows.map((row) => (
				<View key={row.label} style={styles.cell}>
					<AppText variant="caption" tone="secondary">
						{row.label}
					</AppText>
					<AppText variant="caption" mono>
						{row.value}
					</AppText>
				</View>
			))}
		</View>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	grid: {
		flexDirection: "row",
		flexWrap: "wrap",
		rowGap: theme.spacing.md,
	},
	cell: {
		width: "50%",
	},
});

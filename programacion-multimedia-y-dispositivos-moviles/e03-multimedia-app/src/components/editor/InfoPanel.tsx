import AppText from "@/components/ui/AppText";
import { theme } from "@/theme";
import type { EditOperation, EditPreview, OutputFormat } from "@/types/edit";
import { describeOperation } from "@/utils/editPipeline";
import { toMegapixels } from "@/utils/format";
import { ScrollView, StyleSheet, View } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	original: EditPreview;
	originalType: string | null;
	preview: EditPreview;
	output: OutputFormat;
	operations: EditOperation[];
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
function formatKB(sizeKB: number | null) {
	return sizeKB == null ? "?" : `${sizeKB} KB`;
}

function formatOutput({ format, compress }: OutputFormat) {
	return format === "png" ? "PNG (lossless)" : `${format.toUpperCase()} · quality ${compress}`;
}

// ─── Row component ───────────────────────────────────────────────────────────
function Row({ label, original, current }: { label: string; original: string; current: string }) {
	return (
		/* Label, original, current */
		<View style={styles.row}>
			<AppText variant="caption" tone="secondary" style={styles.label}>
				{label}
			</AppText>
			<AppText variant="caption" style={styles.cell}>
				{original}
			</AppText>
			<AppText variant="caption" style={styles.cell}>
				{current}
			</AppText>
		</View>
	);
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function InfoPanel({ original, originalType, preview, output, operations }: Props) {
	const edited = operations.length > 0;

	return (
		/* Scrollable info table */
		<ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
			{/* Column headers */}
			<Row label="" original="Original" current="Current" />
			{/* Comparison rows */}
			<Row
				label="Resolution"
				original={`${original.width} × ${original.height}`}
				current={`${preview.width} × ${preview.height}`}
			/>
			<Row
				label="Megapixels"
				original={`${toMegapixels(original.width, original.height)} MP`}
				current={`${toMegapixels(preview.width, preview.height)} MP`}
			/>
			<Row
				label="Type"
				original={originalType ?? "unknown"}
				current={edited ? "image/jpeg (preview)" : (originalType ?? "unknown")}
			/>
			<Row label="Size" original={formatKB(original.sizeKB)} current={formatKB(preview.sizeKB)} />

			{/* Output format on save */}
			<AppText variant="caption" tone="secondary">
				Output on save: <AppText variant="caption">{formatOutput(output)}</AppText>
			</AppText>

			{/* Operations count */}
			<AppText variant="caption" tone="secondary">
				Operations ({operations.length})
			</AppText>
			{/* Applied operations or empty note */}
			{edited ? (
				operations.map((op, index) => (
					<AppText key={index} variant="caption">
						{index + 1}. {describeOperation(op)}
					</AppText>
				))
			) : (
				<AppText variant="caption">None yet</AppText>
			)}
		</ScrollView>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	scroll: {
		flexGrow: 0,
		flexShrink: 1,
	},
	content: {
		gap: theme.spacing.xs,
	},
	row: {
		flexDirection: "row",
		gap: theme.spacing.sm,
	},
	label: {
		width: 84,
	},
	cell: {
		flex: 1,
	},
});

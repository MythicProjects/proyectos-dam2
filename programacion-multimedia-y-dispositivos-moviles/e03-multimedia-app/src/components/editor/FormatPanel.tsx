import AppText from "@/components/ui/AppText";
import Segmented from "@/components/ui/Segmented";
import { theme } from "@/theme";
import type { OutputFormat } from "@/types/edit";
import type { ImageFormat } from "@/types/media";
import { StyleSheet, View } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	output: OutputFormat;
	onChange: (output: OutputFormat) => void;
	disabled: boolean;
};

// ─── Constants ───────────────────────────────────────────────────────────────
const FORMATS: ImageFormat[] = ["jpeg", "png", "webp"];
const QUALITIES = [0.4, 0.6, 0.8, 1];

// Options for the segmented controls.
const FORMAT_OPTIONS = FORMATS.map((format) => ({ value: format, label: format.toUpperCase() }));
const QUALITY_OPTIONS = QUALITIES.map((compress) => ({ value: compress, label: String(compress) }));

// ─── Component ───────────────────────────────────────────────────────────────
export default function FormatPanel({ output, onChange, disabled }: Props) {
	return (
		/* Output format options */
		<View style={styles.container}>
			{/* Format: JPEG / PNG / WEBP */}
			<Segmented
				options={FORMAT_OPTIONS}
				value={output.format}
				onChange={(format) => onChange({ ...output, format })}
				disabled={disabled}
			/>

			{/* Quality (not for PNG, which is lossless) */}
			{output.format !== "png" && (
				<>
					<AppText variant="label">Quality</AppText>
					<Segmented
						options={QUALITY_OPTIONS}
						value={output.compress}
						onChange={(compress) => onChange({ ...output, compress })}
						disabled={disabled}
					/>
				</>
			)}

			{/* Save note */}
			<AppText variant="caption" tone="secondary">
				Used when saving. The preview is not re-encoded.
			</AppText>
		</View>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	container: {
		gap: theme.spacing.sm,
	},
});

import AppText, { type AppTextTone } from "@/components/ui/AppText";
import Surface from "@/components/ui/Surface";
import { theme } from "@/theme";
import { StyleSheet } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	text: string;
	tone: AppTextTone;
};

// ─── Component ───────────────────────────────────────────────────────────────
export default function EditorMessage({ text, tone }: Props) {
	return (
		/* Status message banner */
		<Surface
			padding="sm"
			shadow="sm"
			color={theme.colors.background}
			containerStyle={styles.message}
			pointerEvents="none"
			accessibilityRole="alert"
			accessibilityLiveRegion="polite"
		>
			<AppText variant="caption" tone={tone}>
				{text}
			</AppText>
		</Surface>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	message: {
		position: "absolute",
		top: theme.spacing.sm,
		left: theme.spacing.md,
		right: theme.spacing.md,
	},
});

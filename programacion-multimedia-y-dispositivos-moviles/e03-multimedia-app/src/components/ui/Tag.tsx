import { theme } from "@/theme";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import AppText from "./AppText";
import HardShadow from "./HardShadow";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	label: string;
	// Fill color. Peach by default; the text stays ink on every fill.
	color?: string;
	// Tags on top of a picture or a video do not need a shadow.
	shadow?: boolean;
	style?: StyleProp<ViewStyle>;
};

// ─── Component ───────────────────────────────────────────────────────────────
// Small uppercase label: month headers, source badges, hints.
export default function Tag({ label, color = theme.colors.peach, shadow = true, style }: Props) {
	return (
		<HardShadow offset={theme.shadows.sm} radius={theme.radius.xs} hidden={!shadow} style={[styles.wrapper, style]}>
			<View style={[styles.tag, { backgroundColor: color }]}>
				<AppText variant="label" style={styles.text}>
					{label}
				</AppText>
			</View>
		</HardShadow>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	wrapper: {
		// Only as wide as its text.
		alignSelf: "flex-start",
	},
	tag: {
		paddingHorizontal: theme.spacing.sm,
		paddingVertical: 2,
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.xs,
	},
	text: {
		textTransform: "uppercase",
	},
});

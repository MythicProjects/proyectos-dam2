import { theme, type RadiusKey, type ShadowKey, type SpacingKey } from "@/theme";
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import HardShadow from "./HardShadow";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = ViewProps & {
	radius?: RadiusKey;
	padding?: SpacingKey;
	// Fill color. Defaults to the warm "surface" beige.
	color?: string;
	// Size of the optional hard shadow.
	shadow?: ShadowKey;
	// With a shadow, the outer layout (margins, flex, position) goes here,
	// because `style` only styles the box itself.
	containerStyle?: StyleProp<ViewStyle>;
	// With a shadow, makes the box fill its wrapper. Only for a wrapper with a set
	// size (e.g. flex: 1): otherwise Yoga would stretch the box to all the free space.
	fill?: boolean;
};

// ─── Component ───────────────────────────────────────────────────────────────
export default function Surface({
	radius = "md",
	padding,
	color = theme.colors.surface,
	shadow,
	containerStyle,
	fill = false,
	style,
	...rest
}: Props) {
	const box = (
		/* Flat box with an ink border */
		<View
			{...rest}
			style={[
				styles.box,
				{ borderRadius: theme.radius[radius], backgroundColor: color },
				padding != null && { padding: theme.spacing[padding] },
				fill && styles.fill,
				style,
			]}
		/>
	);

	if (shadow == null) return box;

	return (
		/* Same box with a hard shadow behind it */
		<HardShadow offset={theme.shadows[shadow]} radius={theme.radius[radius]} style={containerStyle}>
			{box}
		</HardShadow>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	box: {
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
	},
	fill: {
		flexGrow: 1,
	},
});

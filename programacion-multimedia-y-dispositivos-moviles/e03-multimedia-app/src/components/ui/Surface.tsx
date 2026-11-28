import { theme, type ElevationKey, type RadiusKey, type SpacingKey } from "@/theme";
import { StyleSheet, View, type ViewProps } from "react-native";

export type SurfaceVariant = "default" | "strong" | "subtle" | "flat";

type Props = ViewProps & {
	/**
	 * default: translucent with border · strong: denser (modal) with border ·
	 * subtle: translucent, no border · flat: transparent, no border.
	 */
	variant?: SurfaceVariant;
	radius?: RadiusKey;
	padding?: SpacingKey;
	/** Only floating elements should use "floating". */
	elevation?: ElevationKey;
};

export default function Surface({
	variant = "default",
	radius = "md",
	padding,
	elevation = "none",
	style,
	...rest
}: Props) {
	return (
		<View
			{...rest}
			style={[
				variantStyles[variant],
				radiusStyles[radius],
				elevationStyles[elevation],
				padding != null && paddingStyles[padding],
				style,
			]}
		/>
	);
}

const variantStyles = StyleSheet.create({
	default: {
		backgroundColor: theme.colors.surface,
		borderWidth: 1,
		borderColor: theme.colors.border,
	},
	strong: {
		backgroundColor: theme.colors.surfaceStrong,
		borderWidth: 1,
		borderColor: theme.colors.border,
	},
	subtle: {
		backgroundColor: theme.colors.surface,
	},
	flat: {
		backgroundColor: "transparent",
	},
});

const radiusStyles = StyleSheet.create({
	sm: { borderRadius: theme.radius.sm },
	md: { borderRadius: theme.radius.md },
	lg: { borderRadius: theme.radius.lg },
	full: { borderRadius: theme.radius.full },
});

const elevationStyles = StyleSheet.create({
	floating: { boxShadow: theme.elevation.floating },
	none: { boxShadow: theme.elevation.none },
});

const paddingStyles = StyleSheet.create({
	xs: { padding: theme.spacing.xs },
	sm: { padding: theme.spacing.sm },
	md: { padding: theme.spacing.md },
	lg: { padding: theme.spacing.lg },
	xl: { padding: theme.spacing.xl },
});

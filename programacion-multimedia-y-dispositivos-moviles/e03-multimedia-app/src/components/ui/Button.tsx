import { theme, type ElevationKey, type TypographyKey } from "@/theme";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import AppText from "./AppText";

/** Control heights (and diameters for circles). Exported for layout maths. */
export const buttonSizes = {
	sm: 36,
	md: 48,
	lg: 60,
} as const;

/** Icon size that fits each button size. */
export const iconSizes = {
	sm: 18,
	md: 22,
	lg: 28,
} as const;

export type ButtonSize = keyof typeof buttonSizes;

type BaseProps = Omit<PressableProps, "style" | "children" | "onPress" | "disabled" | "accessibilityLabel"> & {
	icon?: ReactNode;
	onPress: () => void;
	disabled?: boolean;
	/** default: translucent with border · accent: solid accent color. */
	variant?: "default" | "accent";
	size?: ButtonSize;
	shape?: "rounded" | "circle";
	/** Only floating controls (the FAB) should use "floating". */
	elevation?: ElevationKey;
	/** Merged last, e.g. for margins or positioning. */
	style?: StyleProp<ViewStyle>;
};

// Without a visible label the screen reader needs an explicit one.
type Props = BaseProps &
	({ label: string; accessibilityLabel?: string } | { label?: undefined; accessibilityLabel: string });

const labelVariant: Record<ButtonSize, TypographyKey> = {
	sm: "caption",
	md: "body",
	lg: "subtitle",
};

/**
 * The pressed look comes from Pressable's style callback, so there is no extra
 * state or re-render: default gets a denser background, accent dims slightly.
 */
export default function Button({
	label,
	icon,
	onPress,
	disabled = false,
	variant = "default",
	size = "md",
	shape = "rounded",
	elevation = "none",
	style,
	accessibilityLabel,
	accessibilityState,
	...rest
}: Props) {
	const isAccent = variant === "accent";

	return (
		<Pressable
			accessibilityRole="button"
			{...rest}
			onPress={onPress}
			disabled={disabled}
			accessibilityLabel={accessibilityLabel ?? label}
			accessibilityState={{ ...accessibilityState, disabled }}
			style={({ pressed }) => [
				styles.base,
				heightStyles[size],
				shape === "circle" ? circleStyles[size] : roundedStyles[size],
				isAccent ? styles.accent : styles.default,
				pressed && (isAccent ? styles.accentPressed : styles.defaultPressed),
				elevationStyles[elevation],
				disabled && styles.disabled,
				style,
			]}
		>
			{icon}
			{label != null && (
				<AppText
					variant={labelVariant[size]}
					style={[styles.label, isAccent && styles.accentLabel]}
					numberOfLines={1}
				>
					{label}
				</AppText>
			)}
		</Pressable>
	);
}

const styles = StyleSheet.create({
	base: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: theme.spacing.xs,
	},
	default: {
		backgroundColor: theme.colors.surface,
		borderWidth: 1,
		borderColor: theme.colors.border,
	},
	defaultPressed: {
		backgroundColor: theme.colors.surfaceStrong,
	},
	accent: {
		backgroundColor: theme.colors.accent,
	},
	accentPressed: {
		opacity: 0.85,
	},
	disabled: {
		opacity: 0.5,
	},
	label: {
		fontWeight: "600",
	},
	accentLabel: {
		color: theme.colors.accentText,
	},
});

const elevationStyles = StyleSheet.create({
	floating: { boxShadow: theme.elevation.floating },
	none: { boxShadow: theme.elevation.none },
});

const heightStyles = StyleSheet.create({
	sm: { height: buttonSizes.sm },
	md: { height: buttonSizes.md },
	lg: { height: buttonSizes.lg },
});

const roundedStyles = StyleSheet.create({
	sm: { paddingHorizontal: theme.spacing.md, borderRadius: theme.radius.md },
	md: { paddingHorizontal: theme.spacing.lg, borderRadius: theme.radius.md },
	lg: { paddingHorizontal: theme.spacing.xl, borderRadius: theme.radius.lg },
});

const circleStyles = StyleSheet.create({
	sm: { width: buttonSizes.sm, borderRadius: theme.radius.full },
	md: { width: buttonSizes.md, borderRadius: theme.radius.full },
	lg: { width: buttonSizes.lg, borderRadius: theme.radius.full },
});

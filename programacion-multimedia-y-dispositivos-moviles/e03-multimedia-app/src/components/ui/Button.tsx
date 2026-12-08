import { theme, type RadiusKey, type ShadowKey, type TypographyKey } from "@/theme";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import AppText from "./AppText";
import HardShadow, { pressedShift } from "./HardShadow";

// ─── Sizes ───────────────────────────────────────────────────────────────────
export const buttonSizes = {
	sm: 36,
	md: 48,
	lg: 60,
} as const;

export const iconSizes = {
	sm: 18,
	md: 22,
	lg: 28,
} as const;

// ─── Types ───────────────────────────────────────────────────────────────────
export type ButtonSize = keyof typeof buttonSizes;
export type ButtonVariant = "default" | "accent" | "secondary" | "danger";

type BaseProps = Omit<PressableProps, "style" | "children" | "onPress" | "disabled" | "accessibilityLabel"> & {
	icon?: ReactNode;
	onPress: () => void;
	disabled?: boolean;
	variant?: ButtonVariant;
	size?: ButtonSize;
	// "square": same width and height, for icon buttons.
	shape?: "rounded" | "square";
	// Optional overrides for special buttons (the + menu, the record button…).
	color?: string;
	radius?: RadiusKey;
	shadow?: ShadowKey;
	// 3 px border, for the + button.
	thick?: boolean;
	// Layout of the whole button (margins, flex, width…).
	style?: StyleProp<ViewStyle>;
};

type Props = BaseProps &
	({ label: string; accessibilityLabel?: string } | { label?: undefined; accessibilityLabel: string });

// ─── Constants ───────────────────────────────────────────────────────────────
const labelVariant: Record<ButtonSize, TypographyKey> = {
	sm: "label",
	md: "label",
	lg: "subtitle",
};

// Fill of each variant. Text is always ink, except the danger variant.
const FILLS: Record<ButtonVariant, string> = {
	default: theme.colors.background,
	accent: theme.colors.orange,
	secondary: theme.colors.aqua,
	danger: theme.colors.background,
};

// ─── Component ───────────────────────────────────────────────────────────────
export default function Button({
	label,
	icon,
	onPress,
	disabled = false,
	variant = "default",
	size = "md",
	shape = "rounded",
	color,
	radius = "md",
	shadow,
	thick = false,
	style,
	accessibilityLabel,
	accessibilityState,
	...rest
}: Props) {
	// Small buttons get a smaller shadow.
	const offset = theme.shadows[shadow ?? (size === "sm" ? "sm" : "md")];
	const borderRadius = theme.radius[radius];

	// ─── Render ──────────────────────────────────────────────────────────────────
	return (
		/* Hard shadow (hidden when disabled) */
		<HardShadow offset={offset} radius={borderRadius} hidden={disabled} style={style}>
			{/* Button face: sinks onto the shadow while pressed */}
			<Pressable
				accessibilityRole="button"
				{...rest}
				onPress={onPress}
				disabled={disabled}
				accessibilityLabel={accessibilityLabel ?? label}
				accessibilityState={{ ...accessibilityState, disabled }}
				style={({ pressed }) => [
					styles.face,
					{ minHeight: buttonSizes[size], borderRadius, backgroundColor: color ?? FILLS[variant] },
					shape === "square" ? { minWidth: buttonSizes[size] } : paddingStyles[size],
					thick && styles.thick,
					pressed && pressedShift(offset),
					disabled && styles.disabled,
				]}
			>
				{/* Optional icon */}
				{icon}
				{/* Optional label */}
				{label != null && (
					<AppText
						variant={labelVariant[size]}
						tone={variant === "danger" ? "danger" : "primary"}
						numberOfLines={1}
					>
						{label}
					</AppText>
				)}
			</Pressable>
		</HardShadow>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	face: {
		// No flexGrow here: without a fixed size, Yoga would stretch the face to all the
		// free space (a tall + button). The width still follows the wrapper (flex: 1,
		// a fixed width…) because a column stretches its children sideways by default.
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: theme.spacing.xs,
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
	},
	thick: {
		borderWidth: theme.borders.thick,
	},
	disabled: {
		opacity: 0.5,
	},
});

const paddingStyles = StyleSheet.create({
	sm: { paddingHorizontal: theme.spacing.md },
	md: { paddingHorizontal: theme.spacing.lg },
	lg: { paddingHorizontal: theme.spacing.xl },
});

import { theme } from "@/theme";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import AppText from "./AppText";
import { buttonSizes } from "./Button";
import HardShadow from "./HardShadow";

// ─── Types ───────────────────────────────────────────────────────────────────
export type SegmentedOption<T> = {
	value: T;
	label: string;
	accessibilityLabel?: string;
};

type Props<T> = {
	options: readonly SegmentedOption<T>[];
	value: T;
	onChange: (value: T) => void;
	disabled?: boolean;
	style?: StyleProp<ViewStyle>;
};

// ─── Component ───────────────────────────────────────────────────────────────
// Joined buttons that share one border; the active one is aqua.
export default function Segmented<T extends string | number>({ options, value, onChange, disabled = false, style }: Props<T>) {
	return (
		/* One shadow for the whole group */
		<HardShadow offset={theme.shadows.sm} style={style}>
			<View style={[styles.group, disabled && styles.disabled]}>
				{options.map((option, index) => {
					const selected = option.value === value;
					return (
						<Pressable
							key={String(option.value)}
							onPress={() => onChange(option.value)}
							disabled={disabled}
							accessibilityRole="button"
							accessibilityLabel={option.accessibilityLabel ?? option.label}
							accessibilityState={{ selected, disabled }}
							style={({ pressed }) => [
								styles.segment,
								// Ink separator between segments (not before the first one).
								index > 0 && styles.separator,
								{ backgroundColor: selected ? theme.colors.aqua : pressed ? theme.colors.surface : theme.colors.background },
							]}
						>
							<AppText variant="label" numberOfLines={1}>
								{option.label}
							</AppText>
						</Pressable>
					);
				})}
			</View>
		</HardShadow>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	group: {
		flexDirection: "row",
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.md,
		// Clips the segments to the rounded corners.
		overflow: "hidden",
	},
	segment: {
		flex: 1,
		// Same height as a normal button: easy to hit with the thumb.
		minHeight: buttonSizes.md,
		alignItems: "center",
		justifyContent: "center",
		paddingHorizontal: theme.spacing.sm,
	},
	separator: {
		borderLeftWidth: theme.borders.regular,
		borderLeftColor: theme.colors.ink,
	},
	disabled: {
		opacity: 0.5,
	},
});

import { theme } from "@/theme";
import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	children: ReactNode;
	// How far (px) the solid block sits to the right and below.
	offset?: number;
	// Same corner radius as the element on top, so the block matches its shape.
	radius?: number;
	color?: string;
	hidden?: boolean;
	// Layout of the whole piece (margins, flex, absolute position…).
	style?: StyleProp<ViewStyle>;
};

// ─── Pressed helper ──────────────────────────────────────────────────────────
// Moves the pressed element onto its shadow: it covers the block exactly,
// so the shadow "disappears" without any extra state.
export function pressedShift(offset: number): ViewStyle {
	return { transform: [{ translateX: offset }, { translateY: offset }] };
}

// ─── Component ───────────────────────────────────────────────────────────────
// Retro hard shadow: a plain ink View drawn behind the child, moved by `offset`.
// We do not use boxShadow/elevation because Android blurs or clips them.
// The padding reserves room for the block, so a parent never cuts it off.
export default function HardShadow({
	children,
	offset = theme.shadows.md,
	radius = theme.radius.md,
	color = theme.colors.ink,
	hidden = false,
	style,
}: Props) {
	return (
		/* Wrapper with room for the shadow */
		<View style={[{ paddingRight: offset, paddingBottom: offset }, style]}>
			{/* Solid block behind the child */}
			{!hidden && (
				<View style={[styles.block, { top: offset, left: offset, borderRadius: radius, backgroundColor: color }]} />
			)}
			{/* The element itself */}
			{children}
		</View>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	block: {
		position: "absolute",
		right: 0,
		bottom: 0,
	},
});

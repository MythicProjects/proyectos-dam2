import { theme } from "@/theme";
import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	children: ReactNode;
	style?: StyleProp<ViewStyle>;
};

// ─── Component ───────────────────────────────────────────────────────────────
// Bottom container for the main controls of a screen. The thumb reaches the
// lower third of the phone easily, so every screen puts its controls here.
export default function ThumbDock({ children, style }: Props) {
	const insets = useSafeAreaInsets();
	return (
		// The bottom margin adds the safe area, so the controls never sit under the home bar.
		<View style={[styles.dock, { paddingBottom: insets.bottom + theme.spacing.lg }, style]}>{children}</View>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	dock: {
		paddingHorizontal: theme.spacing.lg,
		gap: theme.spacing.md,
	},
});

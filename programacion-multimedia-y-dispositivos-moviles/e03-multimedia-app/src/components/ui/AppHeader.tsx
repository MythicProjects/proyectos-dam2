import { theme } from "@/theme";
import { Image, StyleSheet, View } from "react-native";

// ─── Constants ───────────────────────────────────────────────────────────────
// 70s stripes, top to bottom.
const STRIPES = [
	theme.colors.ink,
	theme.colors.teal,
	theme.colors.aqua,
	theme.colors.surface,
	theme.colors.peach,
	theme.colors.orange,
	theme.colors.red,
];
const STRIPE_HEIGHT = 6;
const ICON_SIZE = 32;
const WORDMARK_HEIGHT = 28;
// wordmark.png is 1155 × 378 px: keeping its ratio avoids empty space around it.
const WORDMARK_RATIO = 1155 / 378;

// ─── Component ───────────────────────────────────────────────────────────────
// "Retra" brand header: icon + wordmark, then the stripes. The safe area is
// handled by the screen that places it.
export default function AppHeader() {
	return (
		<View>
			{/* Brand row, read as one element: "Retra" */}
			<View style={styles.brand} accessible accessibilityRole="header" accessibilityLabel="Retra">
				<Image source={require("../../../assets/images/icon.png")} style={styles.icon} />
				<Image source={require("../../../assets/images/wordmark.png")} style={styles.wordmark} resizeMode="contain" />
			</View>
			{/* Colored stripes */}
			{STRIPES.map((color) => (
				<View key={color} style={[styles.stripe, { backgroundColor: color }]} />
			))}
		</View>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	brand: {
		flexDirection: "row",
		alignItems: "center",
		gap: theme.spacing.sm,
		paddingHorizontal: theme.spacing.md,
		paddingVertical: theme.spacing.sm,
	},
	icon: {
		width: ICON_SIZE,
		height: ICON_SIZE,
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.md,
	},
	wordmark: {
		height: WORDMARK_HEIGHT,
		width: WORDMARK_HEIGHT * WORDMARK_RATIO,
	},
	stripe: {
		height: STRIPE_HEIGHT,
	},
});

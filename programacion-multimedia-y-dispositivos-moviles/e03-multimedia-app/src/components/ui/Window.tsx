import { theme, type ShadowKey } from "@/theme";
import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import AppText from "./AppText";
import Surface from "./Surface";

// ─── Sizes ───────────────────────────────────────────────────────────────────
export const TITLE_BAR_HEIGHT = 36;
export const MINI_TITLE_BAR_HEIGHT = 22;

// ─── Title bar ───────────────────────────────────────────────────────────────
type TitleBarProps = {
	title: string;
	color: string;
	// "mini" is the thin bar of the gallery cells.
	size?: "normal" | "mini";
	// Extra content at the right end (for example the REC counter). There is no
	// close button: every screen goes back with the Home button in its ThumbDock.
	right?: ReactNode;
};

// Exported on its own so a pressable cell can reuse the same bar.
export function WindowTitleBar({ title, color, size = "normal", right }: TitleBarProps) {
	const mini = size === "mini";
	return (
		/* Colored bar with an ink line below */
		<View
			style={[
				styles.bar,
				{ backgroundColor: color, height: mini ? MINI_TITLE_BAR_HEIGHT : TITLE_BAR_HEIGHT },
				mini && styles.miniBar,
			]}
		>
			{/* Title in Space Mono, like a file name */}
			<AppText variant="caption" mono numberOfLines={1} style={[styles.title, mini && styles.miniTitle]}>
				{title}
			</AppText>
			{right}
		</View>
	);
}

// ─── Window ──────────────────────────────────────────────────────────────────
type Props = TitleBarProps & {
	children: ReactNode;
	shadow?: ShadowKey;
	// Body of the window (padding, gap…).
	style?: StyleProp<ViewStyle>;
	// Outer layout (margins, flex, position).
	containerStyle?: StyleProp<ViewStyle>;
	// Fill the space given by containerStyle (e.g. flex: 1), see Surface.
	fill?: boolean;
};

// Retro "app window": a Surface with a title bar on top.
export default function Window({ children, shadow = "md", style, containerStyle, fill, ...bar }: Props) {
	return (
		/* Window frame */
		<Surface shadow={shadow} fill={fill} style={styles.frame} containerStyle={containerStyle}>
			<WindowTitleBar {...bar} />
			{/* Window body */}
			<View style={[styles.body, style]}>{children}</View>
		</Surface>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	frame: {
		// Clips the title bar to the rounded corners.
		overflow: "hidden",
		// Can shrink when the outer layout sets a max height.
		flexShrink: 1,
	},
	bar: {
		flexDirection: "row",
		alignItems: "center",
		gap: theme.spacing.sm,
		paddingHorizontal: theme.spacing.sm,
		borderBottomWidth: theme.borders.regular,
		borderBottomColor: theme.colors.ink,
	},
	miniBar: {
		paddingHorizontal: theme.spacing.xs,
	},
	title: {
		flex: 1,
		color: theme.colors.ink,
	},
	miniTitle: {
		fontSize: 10,
		lineHeight: 14,
	},
	body: {
		padding: theme.spacing.md,
		gap: theme.spacing.md,
	},
});

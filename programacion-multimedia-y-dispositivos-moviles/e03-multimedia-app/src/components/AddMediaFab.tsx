import AppText from "@/components/ui/AppText";
import Button, { buttonSizes, iconSizes } from "@/components/ui/Button";
import HardShadow from "@/components/ui/HardShadow";
import { theme } from "@/theme";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, View } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	onPickLibrary: () => void;
	onOpenCamera: () => void;
	onAddLink: () => void;
	onOpenRecorder: () => void;
	bottomInset?: number;
};

type Action = {
	key: string;
	label: string;
	icon: SymbolViewProps["name"];
	color: string;
	run: () => void;
};

// ─── Constants ───────────────────────────────────────────────────────────────
const DURATION_MS = 250;
const FAB_SIZE = buttonSizes.lg;
const FAB_SHADOW = theme.shadows.lg;
const ACTION_SIZE = buttonSizes.md;
const ACTION_SHADOW = theme.shadows.sm;
const ACTION_SPACING = ACTION_SIZE + theme.spacing.lg;
const EDGE_OFFSET = theme.spacing.xl;
const ACTION_COUNT = 4;
// Lines up the center of each action button with the center of the + button
// (both wrappers include the room for their shadow).
const ACTION_INSET = FAB_SHADOW + FAB_SIZE / 2 - (ACTION_SHADOW + ACTION_SIZE / 2);
// Fixed width for each label + button row: an absolute child is otherwise limited to
// the narrow container (the + button) and its content spills out to the right.
const ACTION_ROW_WIDTH = 260;

// ─── Component ───────────────────────────────────────────────────────────────
export default function AddMediaFab({ onPickLibrary, onOpenCamera, onAddLink, onOpenRecorder, bottomInset = 0 }: Props) {
	// ─── State ───────────────────────────────────────────────────────────────────
	const [open, setOpen] = useState(false);
	const progress = useRef(new Animated.Value(0)).current;
	const animation = useRef<Animated.CompositeAnimation | null>(null);

	// ─── Derived values ──────────────────────────────────────────────────────────
	// Top to bottom, in the order they appear above the + button.
	const actions: Action[] = [
		{
			key: "library",
			label: "Add from gallery",
			icon: { ios: "photo.on.rectangle", android: "photo_library", web: "photo_library" },
			color: theme.colors.aqua,
			run: onPickLibrary,
		},
		{
			key: "link",
			label: "Add link",
			icon: { ios: "link", android: "link", web: "link" },
			color: theme.colors.peach,
			run: onAddLink,
		},
		{
			key: "camera",
			label: "Camera",
			icon: { ios: "camera", android: "photo_camera", web: "photo_camera" },
			color: theme.colors.teal,
			run: onOpenCamera,
		},
		{
			key: "recorder",
			label: "Record voice",
			icon: { ios: "mic", android: "mic", web: "mic" },
			color: theme.colors.orange,
			run: onOpenRecorder,
		},
	];

	// ─── Effects ─────────────────────────────────────────────────────────────────
	useEffect(() => {
		return () => animation.current?.stop();
	}, []);

	// ─── Handlers ────────────────────────────────────────────────────────────────
	function animateTo(nextOpen: boolean) {
		animation.current?.stop();
		setOpen(nextOpen);

		animation.current = Animated.timing(progress, {
			toValue: nextOpen ? 1 : 0,
			duration: DURATION_MS,
			easing: nextOpen ? Easing.out(Easing.back(1.5)) : Easing.in(Easing.cubic),
			useNativeDriver: true,
		});

		animation.current.start(({ finished }) => {
			console.log(`FAB ${nextOpen ? "open" : "close"} animation ${finished ? "finished" : "interrupted"}`);
		});
	}

	function runAction(action: () => void) {
		animateTo(false);
		action();
	}

	// ─── Animated values ─────────────────────────────────────────────────────────
	/* eslint-disable react-hooks/refs */
	const backdropOpacity = progress.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
	// 45° turns the + into an ✕.
	const rotate = progress.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "45deg"] });
	const opacity = progress.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1] });
	const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });
	// The first action travels furthest up, the last one sits just above the + button.
	const actionY = actions.map((_, index) =>
		progress.interpolate({ inputRange: [0, 1], outputRange: [0, -ACTION_SPACING * (ACTION_COUNT - index)] }),
	);
	/* eslint-enable react-hooks/refs */

	// ─── Render ──────────────────────────────────────────────────────────────────
	return (
		<>
			{/* Ink backdrop over the whole screen (fades with the menu); tapping it closes the menu */}
			<Animated.View style={[StyleSheet.absoluteFill, styles.overlay, { opacity: backdropOpacity }]} pointerEvents={open ? "auto" : "none"}>
				<Pressable style={StyleSheet.absoluteFill} onPress={() => animateTo(false)} accessibilityLabel="Close add menu" />
			</Animated.View>

			{/* Floating add menu */}
			<View style={[styles.container, { bottom: EDGE_OFFSET + bottomInset }]} pointerEvents="box-none">
				{/* Menu actions (when open): label + square button with its own color */}
				{actions.map((action, index) => (
					<Animated.View
						key={action.key}
						style={[styles.action, { opacity, transform: [{ translateY: actionY[index] }, { scale }] }]}
						pointerEvents={open ? "box-none" : "none"}
					>
						{/* Label (display only: Android ignores taps outside the parent's width) */}
						<HardShadow offset={ACTION_SHADOW} radius={theme.radius.xs}>
							<View style={styles.label} pointerEvents="none">
								<AppText variant="label" numberOfLines={1}>
									{action.label}
								</AppText>
							</View>
						</HardShadow>
						<Button
							shape="square"
							size="md"
							color={action.color}
							onPress={() => runAction(action.run)}
							accessibilityLabel={action.label}
							icon={<SymbolView name={action.icon} size={iconSizes.md} tintColor={theme.colors.ink} />}
						/>
					</Animated.View>
				))}

				{/* Main + button: almost square, thick border, big shadow */}
				<Button
					variant="accent"
					shape="square"
					size="lg"
					radius="lg"
					shadow="lg"
					thick
					onPress={() => animateTo(!open)}
					accessibilityLabel={open ? "Close add menu" : "Add media"}
					accessibilityState={{ expanded: open }}
					icon={
						<Animated.View style={{ transform: [{ rotate }] }}>
							<SymbolView name={{ ios: "plus", android: "add", web: "add" }} size={iconSizes.lg} tintColor={theme.colors.ink} />
						</Animated.View>
					}
				/>
			</View>
		</>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	overlay: {
		backgroundColor: theme.colors.overlay,
	},
	container: {
		position: "absolute",
		right: EDGE_OFFSET,
		width: FAB_SIZE + FAB_SHADOW,
		// Tall enough to hold every open action: Android ignores touches outside the parent.
		height: FAB_SIZE + FAB_SHADOW + ACTION_SPACING * ACTION_COUNT,
		alignItems: "center",
		justifyContent: "flex-end",
	},
	action: {
		position: "absolute",
		right: ACTION_INSET,
		bottom: ACTION_INSET,
		width: ACTION_ROW_WIDTH,
		flexDirection: "row",
		// Button on the right edge (above the +), label just to its left.
		justifyContent: "flex-end",
		alignItems: "center",
		gap: theme.spacing.sm,
	},
	label: {
		paddingHorizontal: theme.spacing.sm,
		paddingVertical: theme.spacing.xs,
		backgroundColor: theme.colors.background,
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.xs,
	},
});

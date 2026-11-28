import Button, { buttonSizes, iconSizes } from "@/components/ui/Button";
import { theme } from "@/theme";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";

type Props = {
	onPickLibrary: () => void;
	onTakePhoto: () => void;
	/** Extra bottom offset, e.g. the safe area inset. */
	bottomInset?: number;
};

const DURATION_MS = 250;
const FAB_SIZE = buttonSizes.lg;
const ACTION_SIZE = buttonSizes.md;
const ACTION_SPACING = ACTION_SIZE + theme.spacing.lg;
const EDGE_OFFSET = theme.spacing.xl;

export default function AddMediaFab({ onPickLibrary, onTakePhoto, bottomInset = 0 }: Props) {
	const [open, setOpen] = useState(false);
	// 0 = collapsed, 1 = expanded. One value drives every animated property.
	const progress = useRef(new Animated.Value(0)).current;
	const animation = useRef<Animated.CompositeAnimation | null>(null);

	// Cleanup: stop any running animation when the component unmounts.
	useEffect(() => {
		return () => animation.current?.stop();
	}, []);

	function animateTo(nextOpen: boolean) {
		// Interrupt a running animation so a fast double tap reverses smoothly
		// from the current value instead of jumping.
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

	// `progress` is a stable Animated.Value created once by useRef; interpolate
	// only builds a native-driven node and never reads the current number, so
	// it is safe in render. The React Compiler rule cannot know that.
	/* eslint-disable react-hooks/refs */
	const rotate = progress.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "45deg"] });
	const opacity = progress.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1] });
	const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });
	const libraryY = progress.interpolate({ inputRange: [0, 1], outputRange: [0, -ACTION_SPACING * 2] });
	const cameraY = progress.interpolate({ inputRange: [0, 1], outputRange: [0, -ACTION_SPACING] });
	/* eslint-enable react-hooks/refs */

	return (
		<View style={[styles.container, { bottom: EDGE_OFFSET + bottomInset }]} pointerEvents="box-none">
			<Animated.View
				style={[styles.action, { opacity, transform: [{ translateY: libraryY }, { scale }] }]}
				pointerEvents={open ? "auto" : "none"}
			>
				<Button
					shape="circle"
					size="md"
					onPress={() => runAction(onPickLibrary)}
					accessibilityLabel="Pick from library"
					icon={
						<SymbolView
							name={{ ios: "photo.on.rectangle", android: "photo_library", web: "photo_library" }}
							size={iconSizes.md}
							tintColor={theme.colors.textPrimary}
						/>
					}
				/>
			</Animated.View>

			<Animated.View
				style={[styles.action, { opacity, transform: [{ translateY: cameraY }, { scale }] }]}
				pointerEvents={open ? "auto" : "none"}
			>
				<Button
					shape="circle"
					size="md"
					onPress={() => runAction(onTakePhoto)}
					accessibilityLabel="Take a photo"
					icon={
						<SymbolView
							name={{ ios: "camera", android: "photo_camera", web: "photo_camera" }}
							size={iconSizes.md}
							tintColor={theme.colors.textPrimary}
						/>
					}
				/>
			</Animated.View>

			<Button
				variant="accent"
				shape="circle"
				size="lg"
				elevation="floating"
				onPress={() => animateTo(!open)}
				accessibilityLabel={open ? "Close add menu" : "Add media"}
				accessibilityState={{ expanded: open }}
				icon={
					<Animated.View style={{ transform: [{ rotate }] }}>
						<SymbolView
							name={{ ios: "plus", android: "add", web: "add" }}
							size={iconSizes.lg}
							tintColor={theme.colors.accentText}
						/>
					</Animated.View>
				}
			/>
		</View>
	);
}

const styles = StyleSheet.create({
	// Large enough to contain the expanded actions: Android does not deliver
	// touches to children drawn outside their parent's bounds. "box-none"
	// lets touches on the empty area reach the gallery underneath.
	// Shadows may overflow it: they are drawn, just not touchable.
	container: {
		position: "absolute",
		right: EDGE_OFFSET,
		width: FAB_SIZE,
		height: FAB_SIZE + ACTION_SPACING * 2,
		alignItems: "center",
		justifyContent: "flex-end",
	},
	// Actions rest behind the FAB (centered on it) and slide up from it.
	action: {
		position: "absolute",
		right: (FAB_SIZE - ACTION_SIZE) / 2,
		bottom: (FAB_SIZE - ACTION_SIZE) / 2,
	},
});

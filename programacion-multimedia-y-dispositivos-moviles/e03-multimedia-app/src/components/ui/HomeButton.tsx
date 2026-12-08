import { theme } from "@/theme";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import type { StyleProp, ViewStyle } from "react-native";
import Button, { iconSizes, type ButtonSize } from "./Button";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	// Optional: the editor passes its own close (it asks before losing changes).
	onPress?: () => void;
	disabled?: boolean;
	size?: ButtonSize;
	style?: StyleProp<ViewStyle>;
};

// ─── Navigation ──────────────────────────────────────────────────────────────
// dismissTo pops the stack back to the chest ("/"), so it works the same from
// any screen and never piles up a second chest on top of the first one.
export function goHome() {
	router.dismissTo("/");
}

// ─── Component ───────────────────────────────────────────────────────────────
// Square button with a house: the only way back, on every screen.
export default function HomeButton({ onPress = goHome, disabled = false, size = "md", style }: Props) {
	return (
		<Button
			shape="square"
			size={size}
			onPress={onPress}
			disabled={disabled}
			accessibilityLabel="Inicio"
			style={style}
			icon={
				<SymbolView name={{ ios: "house.fill", android: "home", web: "home" }} size={iconSizes[size]} tintColor={theme.colors.ink} />
			}
		/>
	);
}

import Button, { iconSizes } from "@/components/ui/Button";
import HomeButton from "@/components/ui/HomeButton";
import Window from "@/components/ui/Window";
import { theme } from "@/theme";
import { SymbolView } from "expo-symbols";
import { StyleSheet } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	// Window title: date of the photo.
	title: string;
	onHome: () => void;
	onUndo: () => void;
	onRevert: () => void;
	onSave: () => void;
	canUndo: boolean;
	canSave: boolean;
	disabled: boolean;
};

// ─── Component ───────────────────────────────────────────────────────────────
// Actions window of the editor: Home, Undo and Revert as square icon buttons,
// and Save filling the rest of the row (the main action is the biggest target).
export default function EditorActions({ title, onHome, onUndo, onRevert, onSave, canUndo, canSave, disabled }: Props) {
	return (
		<Window title={title} color={theme.colors.orange} style={styles.row}>
			<HomeButton onPress={onHome} disabled={disabled} />
			<Button
				shape="square"
				onPress={onUndo}
				disabled={disabled || !canUndo}
				accessibilityLabel="Undo"
				icon={<SymbolView name={{ ios: "arrow.uturn.backward", android: "undo", web: "undo" }} size={iconSizes.md} tintColor={theme.colors.ink} />}
			/>
			<Button
				shape="square"
				onPress={onRevert}
				disabled={disabled || !canUndo}
				accessibilityLabel="Revert"
				icon={
					<SymbolView name={{ ios: "arrow.counterclockwise", android: "restart_alt", web: "restart_alt" }} size={iconSizes.md} tintColor={theme.colors.ink} />
				}
			/>
			<Button label="Save" variant="accent" onPress={onSave} disabled={disabled || !canSave} style={styles.save} />
		</Window>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	row: {
		flexDirection: "row",
		gap: theme.spacing.sm,
	},
	save: {
		flex: 1,
	},
});

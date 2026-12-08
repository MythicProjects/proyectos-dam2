import AppText from "@/components/ui/AppText";
import Surface from "@/components/ui/Surface";
import { theme } from "@/theme";
import { StyleSheet, View } from "react-native";

// ─── Component ───────────────────────────────────────────────────────────────
export default function EmptyGallery() {
	return (
		/* Empty gallery hint */
		<View style={styles.container}>
			<Surface padding="md" shadow="md" color={theme.colors.background}>
				<AppText variant="label">Pulsa + para añadir</AppText>
			</Surface>
		</View>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	container: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
	},
});

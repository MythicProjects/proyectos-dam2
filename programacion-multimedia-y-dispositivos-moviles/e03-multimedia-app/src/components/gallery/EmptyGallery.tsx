import AppText from "@/components/ui/AppText";
import { StyleSheet, View } from "react-native";

export default function EmptyGallery() {
	return (
		<View style={styles.container}>
			<AppText tone="secondary">Pulsa + para añadir</AppText>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
	},
});

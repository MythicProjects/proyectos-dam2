import { theme } from "@/theme";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
	return (
		<>
			{/* Light icons: the app background is dark. */}
			<StatusBar style="light" />
			<Stack
				screenOptions={{
					// Transparent header: each screen draws the aurora behind it and
					// offsets its own content by the header height.
					headerTransparent: true,
					headerStyle: { backgroundColor: "transparent" },
					headerShadowVisible: false,
					headerTintColor: theme.colors.textPrimary,
					contentStyle: { backgroundColor: theme.colors.background },
				}}
			/>
		</>
	);
}

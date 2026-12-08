import { MediaLibraryProvider } from "@/context/MediaLibraryContext";
import { theme } from "@/theme";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";

// ─── Fonts ───────────────────────────────────────────────────────────────────
// The .ttf files (SIL Open Font License) live in assets/fonts and load with
// expo-font, instead of the @expo-google-fonts packages: fewer dependencies.
// The keys are the names used in theme.fonts.
const FONTS = {
	ArchivoBlack: require("../../assets/fonts/ArchivoBlack-Regular.ttf"),
	"Archivo-Medium": require("../../assets/fonts/Archivo-Medium.ttf"),
	"Archivo-Bold": require("../../assets/fonts/Archivo-Bold.ttf"),
	SpaceMono: require("../../assets/fonts/SpaceMono-Regular.ttf"),
	"SpaceMono-Bold": require("../../assets/fonts/SpaceMono-Bold.ttf"),
};

// ─── Component ───────────────────────────────────────────────────────────────
export default function RootLayout() {
	const [fontsLoaded, fontError] = useFonts(FONTS);

	// Until the fonts are ready, show only the background: the text would
	if (!fontsLoaded && !fontError) {
		return <View style={{ flex: 1, backgroundColor: theme.colors.background }} />;
	}

	return (
		// Shared memories for every route below
		<MediaLibraryProvider>
			{/* Status bar (dark icons on the light background) */}
			<StatusBar style="dark" />
			{/* Navigation stack: chest, camera, video viewer, add link, recorder, voice note player */}
			<Stack
				screenOptions={{
					headerShown: false,
					contentStyle: { backgroundColor: theme.colors.background },
				}}
			/>
		</MediaLibraryProvider>
	);
}

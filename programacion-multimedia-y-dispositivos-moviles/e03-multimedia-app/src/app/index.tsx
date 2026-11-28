import GalleryScreen from "@/screens/GalleryScreen";
import { Stack } from "expo-router";

// Expo Router entry route: plays the role of App.tsx and renders GalleryScreen.
export default function Index() {
	return (
		<>
			<Stack.Screen options={{ title: "Gallery" }} />
			<GalleryScreen />
		</>
	);
}

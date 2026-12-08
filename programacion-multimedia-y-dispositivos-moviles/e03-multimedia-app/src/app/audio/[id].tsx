import AudioPlayerScreen from "@/screens/AudioPlayerScreen";
import { useLocalSearchParams } from "expo-router";

// ─── Component ───────────────────────────────────────────────────────────────
export default function AudioRoute() {
	const { id } = useLocalSearchParams<{ id: string }>();
	return <AudioPlayerScreen key={id} id={id} />;
}

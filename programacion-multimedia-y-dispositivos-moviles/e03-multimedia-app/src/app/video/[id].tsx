import VideoViewerScreen from "@/screens/VideoViewerScreen";
import { useLocalSearchParams } from "expo-router";

// ─── Component ───────────────────────────────────────────────────────────────
export default function VideoRoute() {
	const { id } = useLocalSearchParams<{ id: string }>();
	return <VideoViewerScreen id={id} />;
}

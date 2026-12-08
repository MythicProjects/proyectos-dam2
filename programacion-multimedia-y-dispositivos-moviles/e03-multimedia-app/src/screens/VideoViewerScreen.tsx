import AppText from "@/components/ui/AppText";
import Button from "@/components/ui/Button";
import ProgressBar from "@/components/ui/ProgressBar";
import FitFrame from "@/components/ui/FitFrame";
import FloatingPanel from "@/components/ui/FloatingPanel";
import HomeButton from "@/components/ui/HomeButton";
import InfoGrid from "@/components/ui/InfoGrid";
import Tag from "@/components/ui/Tag";
import ThumbDock from "@/components/ui/ThumbDock";
import Window from "@/components/ui/Window";
import { useMediaLibrary } from "@/context/MediaLibraryContext";
import { theme } from "@/theme";
import { formatCellDate, formatDuration, toKB } from "@/utils/format";
import { videoSourceKind, type VideoSourceKind } from "@/utils/media";
import { useEvent, useEventListener } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import { useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	id: string;
};

// ─── Constants ───────────────────────────────────────────────────────────────
const SEEK_SECONDS = 10;
// The position never lands exactly on the duration, so "at the end" allows a small margin.
const END_TOLERANCE_SEC = 0.5;
const DEFAULT_ASPECT_RATIO = 16 / 9;

const SOURCE_LABELS: Record<VideoSourceKind, string> = {
	local: "LOCAL",
	remote: "REMOTO",
	hls: "HLS",
};

// ─── Component ───────────────────────────────────────────────────────────────
// Player with our own controls. When the screen closes, useVideoPlayer releases
// the player by itself, so there is no manual cleanup here.
export default function VideoViewerScreen({ id }: Props) {
	// ─── State ───────────────────────────────────────────────────────────────────
	const insets = useSafeAreaInsets();
	const library = useMediaLibrary();
	const item = library.items.find((candidate) => candidate.id === id);
	const video = item?.type === "video" ? item : null;

	// Hooks cannot be skipped, so the player is always created; with null it just has no source.
	const player = useVideoPlayer(video?.uri ?? null, (p) => {
		// timeUpdate is off by default; every half second is enough for a progress bar.
		p.timeUpdateEventInterval = 0.5;
	});

	// Player events turned into state, so the screen re-renders when they change.
	const { isPlaying } = useEvent(player, "playingChange", { isPlaying: player.playing });
	const { status, error } = useEvent(player, "statusChange", { status: player.status });
	const [currentTime, setCurrentTime] = useState(0);
	const [duration, setDuration] = useState(0);
	const [timesWatched, setTimesWatched] = useState(0);
	const [infoOpen, setInfoOpen] = useState(false);
	const durationChecked = useRef(false);

	// ─── Player listeners ────────────────────────────────────────────────────────
	useEventListener(player, "timeUpdate", (event) => setCurrentTime(event.currentTime));

	useEventListener(player, "playToEnd", () => setTimesWatched((count) => count + 1));

	useEventListener(player, "statusChange", (event) => {
		if (event.status !== "readyToPlay") return;
		setDuration(player.duration);

		// Duration fix, only the first time: the camera counter starts before the real
		// recording does, so the stored duration can be a second or two off.
		if (durationChecked.current || !video) return;
		durationChecked.current = true;
		const realSec = Math.round(player.duration);
		if (realSec > 0 && realSec !== video.durationSec) {
			library.updateMedia(video.id, { durationSec: realSec });
		}
	});

	// ─── Handlers ────────────────────────────────────────────────────────────────
	function togglePlay() {
		if (isPlaying) {
			player.pause();
			return;
		}
		// At the end, play() would do nothing: start again from the beginning.
		if (player.duration > 0 && player.currentTime >= player.duration - END_TOLERANCE_SEC) {
			// The player is a native object whose API is setting properties, not React state.
			// eslint-disable-next-line react-hooks/immutability
			player.currentTime = 0;
		}
		player.play();
	}

	function retry() {
		if (!video) return;
		// Loading the same source again clears the error (e.g. once the connection is back).
		player.replaceAsync(video.uri).catch(() => {});
	}

	// ─── Render ──────────────────────────────────────────────────────────────────
	if (!video) {
		return (
			/* Not found message, with Home in the thumb zone */
			<View style={[styles.screen, { paddingTop: insets.top }]}>
				<View style={styles.centered}>
					<AppText tone="secondary">{library.loading ? "Loading…" : "This video no longer exists."}</AppText>
				</View>
				<ThumbDock>
					<HomeButton style={styles.home} />
				</ThumbDock>
			</View>
		);
	}

	// ─── Derived values ──────────────────────────────────────────────────────────
	const ready = status === "readyToPlay";
	const totalSec = duration > 0 ? duration : (video.durationSec ?? 0);
	const progress = totalSec > 0 ? Math.min(currentTime / totalSec, 1) : 0;
	// Links have no stored size: 16:9 until then (contain fills the rest with the background).
	const aspectRatio = video.width && video.height ? video.width / video.height : DEFAULT_ASPECT_RATIO;
	const sourceLabel = SOURCE_LABELS[videoSourceKind(video)];

	// File card of the Info panel.
	const properties = [
		video.width != null && video.height != null ? { label: "Resolution", value: `${video.width} × ${video.height}` } : null,
		{ label: "Format", value: video.mimeType ?? "unknown" },
		video.fileSize != null ? { label: "Size", value: `${toKB(video.fileSize)} KB` } : null,
		{ label: "Duration", value: video.durationSec != null ? formatDuration(video.durationSec) : "?" },
		{ label: "Source", value: sourceLabel },
		{ label: "Times watched", value: String(timesWatched) },
	].filter((row) => row != null);

	return (
		/* Video player screen: everything grouped at the bottom, near the thumb */
		<View style={[styles.screen, { paddingTop: insets.top + theme.spacing.sm }]}>
			{/* Video, progress and time (the Info panel floats over them) */}
			<View style={styles.content}>
				{/* Whole video, centered in the free space (landscape or portrait) */}
				<FitFrame aspectRatio={aspectRatio}>
					<VideoView player={player} style={styles.video} nativeControls={false} contentFit="contain" />
					<Tag label={sourceLabel} shadow={false} style={styles.badge} />
				</FitFrame>
				{/* Progress (visual only), time and player status */}
				<ProgressBar progress={progress} />
				<View style={styles.timeRow}>
					<AppText variant="caption" mono>
						{formatDuration(currentTime)} / {formatDuration(totalSec)}
					</AppText>
					<View style={styles.statusRow}>
						{status === "loading" && <ActivityIndicator color={theme.colors.teal} />}
						<AppText variant="caption" mono tone="secondary">
							{status}
						</AppText>
					</View>
				</View>

				{/* Info panel: file card in two columns */}
				{infoOpen && (
					<FloatingPanel title="info" onClose={() => setInfoOpen(false)}>
						<InfoGrid rows={properties} />
					</FloatingPanel>
				)}
			</View>

			{/* Thumb zone: controls window */}
			<ThumbDock>
				<Window title={formatCellDate(video.createdAt)} color={theme.colors.teal}>
					{/* Row 1: Home on the left, Info on the right */}
					<View style={styles.spreadRow}>
						<HomeButton />
						<Button
							label="Info"
							variant={infoOpen ? "accent" : "default"}
							accessibilityState={{ expanded: infoOpen }}
							onPress={() => setInfoOpen((open) => !open)}
						/>
					</View>

					{status === "error" ? (
						/* Row 2 on error: message and retry */
						<View style={styles.errorBox}>
							<AppText tone="danger">{error?.message ?? "The video could not be loaded."}</AppText>
							<Button label="Retry" variant="accent" onPress={retry} />
						</View>
					) : (
						/* Row 2: −10 s, play/pause (widest), +10 s */
						<View style={styles.buttonsRow}>
							<Button label={`−${SEEK_SECONDS}`} disabled={!ready} onPress={() => player.seekBy(-SEEK_SECONDS)} />
							<Button
								label={isPlaying ? "Pause" : "Play"}
								variant="accent"
								disabled={!ready}
								onPress={togglePlay}
								style={styles.playButton}
							/>
							<Button label={`+${SEEK_SECONDS}`} disabled={!ready} onPress={() => player.seekBy(SEEK_SECONDS)} />
						</View>
					)}
				</Window>
			</ThumbDock>
		</View>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	// Only as wide as itself: the dock is a column, which would stretch it.
	home: {
		alignSelf: "flex-start",
	},
	screen: {
		flex: 1,
		backgroundColor: theme.colors.background,
		gap: theme.spacing.md,
	},
	centered: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
	},
	// Takes the free space; the video frame grows inside it.
	content: {
		flex: 1,
		paddingHorizontal: theme.spacing.lg,
		gap: theme.spacing.sm,
	},
	// Same color as the screen: if the shape does not match, no colored bands show.
	video: {
		flex: 1,
		backgroundColor: theme.colors.background,
	},
	badge: {
		position: "absolute",
		top: theme.spacing.sm,
		left: theme.spacing.sm,
	},
	timeRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
	},
	statusRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: theme.spacing.sm,
	},
	spreadRow: {
		flexDirection: "row",
		justifyContent: "space-between",
	},
	errorBox: {
		gap: theme.spacing.md,
	},
	buttonsRow: {
		flexDirection: "row",
		gap: theme.spacing.md,
	},
	playButton: {
		flex: 1,
	},
});

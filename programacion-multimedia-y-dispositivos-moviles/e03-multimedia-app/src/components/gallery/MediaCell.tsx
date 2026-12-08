import Waveform from "@/components/audio/Waveform";
import AppText from "@/components/ui/AppText";
import { iconSizes } from "@/components/ui/Button";
import HardShadow, { pressedShift } from "@/components/ui/HardShadow";
import Tag from "@/components/ui/Tag";
import { WindowTitleBar } from "@/components/ui/Window";
import { useVideoThumbnail } from "@/hooks/useVideoThumbnail";
import { theme } from "@/theme";
import type { AudioItem, MediaItem, VideoItem } from "@/types/media";
import { formatCellDate, formatDuration } from "@/utils/format";
import { videoSourceKind } from "@/utils/media";
import { Image as ExpoImage } from "expo-image";
import { SymbolView } from "expo-symbols";
import { memo } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	item: MediaItem;
	x: number;
	y: number;
	width: number;
	height: number;
	selected: boolean;
	onPress: (id: string) => void;
	onLongPress: (id: string) => void;
};

// ─── Constants ───────────────────────────────────────────────────────────────
const CHECK_SIZE = 22;
const PLAY_SIZE = 30;
const MINI_WAVE_HEIGHT = 28;
const SHADOW = theme.shadows.sm;

const LABELS: Record<MediaItem["type"], string> = {
	image: "Photo",
	video: "Video",
	audio: "Voice note",
};

// ─── Cell content ────────────────────────────────────────────────────────────
// What the cell shows depends on the type; the switch makes TypeScript check every case.
function CellContent({ item }: { item: MediaItem }) {
	switch (item.type) {
		case "image":
			return <Image source={{ uri: item.uri }} style={styles.fill} resizeMode="cover" />;
		case "video":
			return <VideoTile item={item} />;
		case "audio":
			return <AudioTile item={item} />;
	}
}

// Duration in a small Space Mono box, bottom right.
function DurationBox({ durationSec }: { durationSec: number | null }) {
	if (durationSec == null) return null;
	return (
		<View style={styles.duration}>
			<AppText variant="caption" mono style={styles.durationText}>
				{formatDuration(durationSec)}
			</AppText>
		</View>
	);
}

function AudioTile({ item }: { item: AudioItem }) {
	return (
		<View style={[styles.fill, styles.tile, styles.audioTile]}>
			{/* Mini waveform in ink, or a mic icon for old notes without one */}
			{item.waveform ? (
				<View style={styles.miniWave}>
					<Waveform levels={item.waveform} height={MINI_WAVE_HEIGHT} playedColor={theme.colors.ink} />
				</View>
			) : (
				<SymbolView name={{ ios: "mic.fill", android: "mic", web: "mic" }} size={iconSizes.md} tintColor={theme.colors.ink} />
			)}
			<DurationBox durationSec={item.durationSec} />
		</View>
	);
}

function VideoTile({ item }: { item: VideoItem }) {
	const kind = videoSourceKind(item);
	// HLS streams are playlists: no frame can be taken from them.
	const thumbnail = useVideoThumbnail(kind === "hls" ? null : item.uri);

	return (
		<View style={[styles.fill, styles.tile, styles.videoTile]}>
			{/* Video frame behind (while it loads, the inkSoft background shows) */}
			{thumbnail && <ExpoImage source={thumbnail} style={StyleSheet.absoluteFill} contentFit="cover" />}
			{/* Square orange play button */}
			<View style={styles.play}>
				<SymbolView name={{ ios: "play.fill", android: "play_arrow", web: "play_arrow" }} size={iconSizes.sm} tintColor={theme.colors.ink} />
			</View>
			{/* Source badge for links */}
			{kind !== "local" && <Tag label={kind === "hls" ? "HLS" : "WEB"} shadow={false} style={styles.badge} />}
			<DurationBox durationSec={item.durationSec} />
		</View>
	);
}

// ─── Component ───────────────────────────────────────────────────────────────
// A mini retro window: thin title bar in the color of its type, content below.
// memo + a boolean `selected`: only the cells that change are drawn again.
const MediaCell = memo(function MediaCell({ item, x, y, width, height, selected, onPress, onLongPress }: Props) {
	// Selected cells get an orange border and shadow.
	const frameColor = selected ? theme.colors.orange : theme.colors.ink;

	return (
		/* Shadow wrapper, placed by the Fibonacci layout */
		<HardShadow
			offset={SHADOW}
			radius={theme.radius.md}
			color={frameColor}
			style={[styles.cell, { left: x, top: y, width, height }]}
		>
			{/* Tappable window: sinks onto its shadow while pressed */}
			<Pressable
				style={({ pressed }) => [styles.window, { borderColor: frameColor }, pressed && pressedShift(SHADOW)]}
				onPress={() => onPress(item.id)}
				onLongPress={() => onLongPress(item.id)}
				accessibilityRole="imagebutton"
				accessibilityLabel={LABELS[item.type]}
				accessibilityHint="Long press to select"
				accessibilityState={{ selected }}
			>
				{/* Weekday, day and time: the month is in the section header */}
				<WindowTitleBar title={formatCellDate(item.createdAt)} color={theme.mediaColors[item.type]} size="mini" />
				<View style={styles.content}>
					{/* Photo, video tile or audio tile */}
					<CellContent item={item} />
					{/* ✓ in a square (only when selected) */}
					{selected && (
						<View style={styles.check}>
							<AppText variant="label">✓</AppText>
						</View>
					)}
				</View>
			</Pressable>
		</HardShadow>
	);
});

export default MediaCell;

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	cell: {
		position: "absolute",
	},
	window: {
		flexGrow: 1,
		borderWidth: theme.borders.regular,
		borderRadius: theme.radius.md,
		backgroundColor: theme.colors.background,
		// Clips the title bar and the photo to the rounded corners.
		overflow: "hidden",
	},
	content: {
		flex: 1,
	},
	fill: {
		width: "100%",
		height: "100%",
	},
	tile: {
		alignItems: "center",
		justifyContent: "center",
	},
	audioTile: {
		paddingHorizontal: theme.spacing.sm,
		backgroundColor: theme.colors.background,
	},
	videoTile: {
		backgroundColor: theme.colors.inkSoft,
	},
	miniWave: {
		alignSelf: "stretch",
	},
	play: {
		width: PLAY_SIZE,
		height: PLAY_SIZE,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: theme.colors.orange,
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.xs,
	},
	duration: {
		position: "absolute",
		right: theme.spacing.xs,
		bottom: theme.spacing.xs,
		paddingHorizontal: 3,
		backgroundColor: theme.colors.background,
		borderWidth: 1,
		borderColor: theme.colors.ink,
	},
	durationText: {
		fontSize: 10,
		lineHeight: 14,
	},
	badge: {
		position: "absolute",
		top: theme.spacing.xs,
		left: theme.spacing.xs,
	},
	check: {
		position: "absolute",
		top: theme.spacing.xs,
		right: theme.spacing.xs,
		width: CHECK_SIZE,
		height: CHECK_SIZE,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: theme.colors.orange,
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.xs,
	},
});

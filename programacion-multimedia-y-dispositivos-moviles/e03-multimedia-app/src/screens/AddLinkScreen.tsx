import AppText from "@/components/ui/AppText";
import Button from "@/components/ui/Button";
import HomeButton from "@/components/ui/HomeButton";
import Tag from "@/components/ui/Tag";
import ThumbDock from "@/components/ui/ThumbDock";
import Window from "@/components/ui/Window";
import { useMediaLibrary } from "@/context/MediaLibraryContext";
import { theme } from "@/theme";
import { isHlsUrl, isValidVideoUrl, toRemoteVideoItem } from "@/utils/media";
import { useEventListener } from "expo";
import { router } from "expo-router";
import { useVideoPlayer, VideoView, type VideoPlayerStatus } from "expo-video";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ─── Component ───────────────────────────────────────────────────────────────
export default function AddLinkScreen() {
	// ─── State ───────────────────────────────────────────────────────────────────
	const insets = useSafeAreaInsets();
	const library = useMediaLibrary();
	const [text, setText] = useState("");
	// URL loaded in the preview (set when "Check" is pressed, not on every key).
	const [checkedUrl, setCheckedUrl] = useState<string | null>(null);
	const [status, setStatus] = useState<VideoPlayerStatus>("idle");
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	// Starts empty: the source is set later with replaceAsync. Muted, it is only a preview.
	const player = useVideoPlayer(null, (p) => {
		p.muted = true;
	});

	// ─── Player listeners ────────────────────────────────────────────────────────
	useEventListener(player, "statusChange", (event) => {
		setStatus(event.status);
		setErrorMessage(event.error?.message ?? null);
	});

	// ─── Derived values ──────────────────────────────────────────────────────────
	const url = text.trim();
	const isValid = isValidVideoUrl(url);
	const kindLabel = isHlsUrl(url) ? "HLS" : "Remote MP4";
	// The preview must belong to the URL in the field: editing it after checking disables saving.
	const canSave = isValid && checkedUrl === url && status === "readyToPlay";

	// ─── Handlers ────────────────────────────────────────────────────────────────
	function checkLink() {
		if (!isValid) return;
		setCheckedUrl(url);
		// Set "loading" now, so the status of the previous URL is never used for this one.
		setStatus("loading");
		setErrorMessage(null);
		player.replaceAsync(url).catch((e) => {
			setStatus("error");
			setErrorMessage(e instanceof Error ? e.message : "Could not load the link");
		});
	}

	function saveLink() {
		if (!canSave) return;
		// Live streams report no duration (0), so it is stored as unknown.
		const durationSec = player.duration > 0 ? Math.round(player.duration) : null;
		// addItems does not copy remote videos: only the link is saved.
		library.addItems([toRemoteVideoItem(url, durationSec)]);
		router.back();
	}

	// ─── Render ──────────────────────────────────────────────────────────────────
	return (
		/* Add link screen */
		<View style={[styles.screen, { paddingTop: insets.top + theme.spacing.sm }]}>
			{/* Free space, with the preview centered in it */}
			<View style={styles.stage}>
				{/* Preview window: type badge in the bar, paused 16:9 video (no native controls) and its status */}
				<Window
					title="vista_previa"
					color={theme.colors.teal}
					right={isValid && <Tag label={kindLabel} shadow={false} />}
					style={styles.preview}
				>
					<View style={styles.videoFrame}>
						<VideoView player={player} style={styles.video} nativeControls={false} contentFit="contain" />
					</View>
					<View style={styles.statusRow}>
						{status === "loading" && <ActivityIndicator color={theme.colors.teal} />}
						<AppText variant="caption" mono tone={status === "error" ? "danger" : "secondary"}>
							status: {checkedUrl ? status : "not checked"}
						</AppText>
					</View>
					{status === "error" && errorMessage && (
						<AppText variant="caption" tone="danger">
							{errorMessage}
						</AppText>
					)}
				</Window>
			</View>

			{/* Thumb zone: the form (URL, check, save) and Home */}
			<ThumbDock>
				{/* Form window: URL field, detected type, check and save */}
				<Window title="añadir_enlace" color={theme.colors.peach}>
					<View style={styles.field}>
						<AppText variant="label" nativeID="urlLabel">
							Video URL
						</AppText>
						<TextInput
							value={text}
							onChangeText={setText}
							placeholder="https://…"
							placeholderTextColor={theme.colors.inkSoft}
							keyboardType="url"
							autoCapitalize="none"
							autoCorrect={false}
							accessibilityLabelledBy="urlLabel"
							style={styles.input}
						/>
						{/* Detected type or validation message */}
						{url.length > 0 &&
							(isValid ? (
								<AppText variant="caption" tone="secondary">
									Detected type: {kindLabel}
								</AppText>
							) : (
								<AppText variant="caption" tone="danger">
									The link must start with http:// or https://
								</AppText>
							))}
					</View>
					{/* Check and save, half the row each */}
					<View style={styles.actions}>
						<Button label="Check" variant="secondary" disabled={!isValid} onPress={checkLink} style={styles.half} />
						<Button label="Save to chest" variant="accent" disabled={!canSave} onPress={saveLink} style={styles.half} />
					</View>
				</Window>
				<HomeButton style={styles.home} />
			</ThumbDock>
		</View>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	screen: {
		flex: 1,
		backgroundColor: theme.colors.background,
		gap: theme.spacing.md,
	},
	// Takes the free space above the dock and centers the preview vertically.
	stage: {
		flex: 1,
		justifyContent: "center",
		paddingHorizontal: theme.spacing.lg,
	},
	preview: {
		gap: theme.spacing.sm,
	},
	videoFrame: {
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.xs,
		overflow: "hidden",
	},
	video: {
		width: "100%",
		aspectRatio: 16 / 9,
		backgroundColor: theme.colors.inkSoft,
	},
	statusRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: theme.spacing.sm,
	},
	field: {
		gap: theme.spacing.xs,
	},
	input: {
		fontFamily: theme.fonts.mono,
		fontSize: 13,
		color: theme.colors.ink,
		backgroundColor: theme.colors.background,
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.sm,
		paddingHorizontal: theme.spacing.md,
		// 48 px tall, like the buttons: easy to tap with the thumb.
		minHeight: 48,
	},
	actions: {
		flexDirection: "row",
		gap: theme.spacing.sm,
	},
	half: {
		flex: 1,
	},
	// Only as wide as itself: the dock is a column, which would stretch it.
	home: {
		alignSelf: "flex-start",
	},
});

import Waveform from "@/components/audio/Waveform";
import AppText from "@/components/ui/AppText";
import Button, { iconSizes } from "@/components/ui/Button";
import FloatingPanel from "@/components/ui/FloatingPanel";
import HomeButton from "@/components/ui/HomeButton";
import InfoGrid from "@/components/ui/InfoGrid";
import ProgressBar from "@/components/ui/ProgressBar";
import Segmented from "@/components/ui/Segmented";
import ThumbDock from "@/components/ui/ThumbDock";
import Window from "@/components/ui/Window";
import { useMediaLibrary } from "@/context/MediaLibraryContext";
import { getErrorMessage } from "@/hooks/useImageProcessor";
import { theme } from "@/theme";
import type { AudioItem } from "@/types/media";
import { formatCellDate, formatDateTime, formatDuration, toKB } from "@/utils/format";
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { File } from "expo-file-system";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	id: string;
};

// ─── Constants ───────────────────────────────────────────────────────────────
const RATES = [1, 1.5, 2];
// Speed options for the segmented control: "1×", "1,5×", "2×".
const RATE_OPTIONS = RATES.map((value) => ({
	value,
	label: `${String(value).replace(".", ",")}×`,
}));
// Jump of the ⏪ / ⏩ buttons.
const SKIP_SECONDS = 10;
// Inner padding of the waveform box (taken off the measured height).
const WAVE_PADDING = theme.spacing.sm;

// ─── Component ───────────────────────────────────────────────────────────────
// useAudioPlayer releases the player by itself when the screen closes.
export default function AudioPlayerScreen({ id }: Props) {
	// ─── State ───────────────────────────────────────────────────────────────────
	const insets = useSafeAreaInsets();
	const library = useMediaLibrary();
	const item = library.items.find((candidate) => candidate.id === id);
	const note = item?.type === "audio" ? item : null;

	// Hooks cannot be skipped, so the player is always created; with null it has no source.
	const player = useAudioPlayer(note?.uri ?? null);
	const status = useAudioPlayerStatus(player);
	const [rate, setRate] = useState(1);
	const [error, setError] = useState<string | null>(null);
	const [infoOpen, setInfoOpen] = useState(false);
	// Height of the waveform box: the bars grow to fill it.
	const [waveHeight, setWaveHeight] = useState(0);

	// Checked once per file: a note whose file was deleted outside the app cannot play.
	const fileMissing = useMemo(() => (note ? !new File(note.uri).exists : false), [note]);

	// Every voice note in the chest, newest first.
	const notes = useMemo(
		() =>
			library.items
				.filter((candidate): candidate is AudioItem => candidate.type === "audio")
				.sort((a, b) => b.createdAt - a.createdAt),
		[library.items],
	);

	// ─── Effects ─────────────────────────────────────────────────────────────────
	// On iOS, without this the note is silent when the phone is in silent mode.
	useEffect(() => {
		setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
	}, []);

	// ─── Handlers ────────────────────────────────────────────────────────────────
	async function togglePlayback() {
		if (status.playing) {
			player.pause();
			return;
		}
		try {
			setError(null);
			// The player does not go back to the start by itself after finishing.
			const atEnd = status.duration > 0 && status.currentTime >= status.duration;
			if (status.didJustFinish || atEnd) await player.seekTo(0);
			player.play();
		} catch (e) {
			setError(`No se pudo reproducir: ${getErrorMessage(e)}`);
		}
	}

	// ⏪ / ⏩: moves the position, kept between the start and the end of the note.
	async function skipBy(seconds: number) {
		try {
			setError(null);
			const target = Math.max(status.currentTime + seconds, 0);
			// The duration is 0 until the file is loaded: then only the start limit applies.
			await player.seekTo(status.duration > 0 ? Math.min(target, status.duration) : target);
		} catch (e) {
			setError(`No se pudo saltar: ${getErrorMessage(e)}`);
		}
	}

	function changeRate(next: number) {
		player.setPlaybackRate(next);
		setRate(next);
	}

	function onWaveLayout(event: LayoutChangeEvent) {
		setWaveHeight(Math.max(event.nativeEvent.layout.height - WAVE_PADDING * 2, 0));
	}

	// ─── Render ──────────────────────────────────────────────────────────────────
	if (!note) {
		return (
			/* Not found message, with Home in the thumb zone */
			<View style={[styles.screen, { paddingTop: insets.top }]}>
				<View style={styles.centered}>
					<AppText tone="secondary">{library.loading ? "Cargando…" : "Esta nota ya no existe."}</AppText>
				</View>
				<ThumbDock>
					<HomeButton style={styles.home} />
				</ThumbDock>
			</View>
		);
	}

	// ─── Derived values ──────────────────────────────────────────────────────────
	const totalSec = status.duration > 0 ? status.duration : (note.durationSec ?? 0);
	const progress = totalSec > 0 ? Math.min(status.currentTime / totalSec, 1) : 0;
	const canPlay = status.isLoaded && !fileMissing;
	const details = [
		{ label: "Fecha", value: formatDateTime(note.createdAt) },
		{ label: "Formato", value: note.mimeType ?? "desconocido" },
		{ label: "Tamaño", value: note.fileSize != null ? `${toKB(note.fileSize)} KB` : "?" },
		{ label: "Duración", value: note.durationSec != null ? formatDuration(note.durationSec) : "?" },
	];

	return (
		/* Voice note player */
		<View style={[styles.screen, { paddingTop: insets.top + theme.spacing.sm }]}>
			{/* Waveform window, filling all the free space (the Info panel floats over it) */}
			<View style={styles.content}>
				<Window title={formatCellDate(note.createdAt)} color={theme.colors.orange} containerStyle={styles.grow} fill style={styles.waveWindow}>
					{/* Waveform in a framed box that grows: played part in ink, the rest in aqua */}
					<View style={styles.waveBox} onLayout={onWaveLayout}>
						{note.waveform ? (
							waveHeight > 0 && <Waveform levels={note.waveform} height={waveHeight} progress={progress} />
						) : (
							/* Old notes without a waveform: a mic icon instead */
							<SymbolView name={{ ios: "mic.fill", android: "mic", web: "mic" }} size={iconSizes.lg} tintColor={theme.colors.ink} style={styles.micIcon} />
						)}
					</View>
					{/* Progress and time */}
					<ProgressBar progress={progress} />
					<View style={styles.timeRow}>
						<AppText variant="caption" mono>
							{formatDuration(status.currentTime)}
						</AppText>
						<AppText variant="caption" mono>
							{formatDuration(totalSec)}
						</AppText>
					</View>
					{/* Loading and errors */}
					{status.isBuffering && (
						<AppText variant="caption" tone="secondary">
							Cargando…
						</AppText>
					)}
					{fileMissing && <AppText tone="danger">No se encuentra el archivo de esta nota.</AppText>}
					{error && <AppText tone="danger">{error}</AppText>}
				</Window>

				{/* Info panel: file card and the list of the other notes */}
				{infoOpen && (
					<FloatingPanel title="info" onClose={() => setInfoOpen(false)}>
						<ScrollView style={styles.infoScroll} contentContainerStyle={styles.infoContent}>
							<InfoGrid rows={details} />
							<AppText variant="label">Otras notas</AppText>
							{/* Voice note list: tap one to play it */}
							<View style={styles.list}>
								{notes.map((other, index) => {
									const current = other.id === note.id;
									return (
										<Pressable
											key={other.id}
											disabled={current}
											// replace, not push: switching notes should not pile up screens.
											onPress={() => router.replace({ pathname: "/audio/[id]", params: { id: other.id } })}
											accessibilityRole="button"
											accessibilityState={{ selected: current }}
											style={({ pressed }) => [
												styles.row,
												index > 0 && styles.rowSeparator,
												// The current note is highlighted in peach.
												{
													backgroundColor: current
														? theme.colors.peach
														: pressed
															? theme.colors.surface
															: theme.colors.background,
												},
											]}
										>
											<AppText variant="label">{formatDateTime(other.createdAt)}</AppText>
											<AppText variant="caption" mono>
												{other.durationSec != null ? formatDuration(other.durationSec) : "?"}
											</AppText>
										</Pressable>
									);
								})}
							</View>
						</ScrollView>
					</FloatingPanel>
				)}
			</View>

			{/* Thumb zone: controls window */}
			<ThumbDock>
				<Window title="controles" color={theme.colors.peach}>
					{/* Row 1: Home and Info */}
					<View style={styles.spreadRow}>
						<HomeButton />
						<Button
							label="Info"
							variant={infoOpen ? "accent" : "default"}
							accessibilityState={{ expanded: infoOpen }}
							onPress={() => setInfoOpen((open) => !open)}
						/>
					</View>

					{/* Row 2: ⏪ play / pause ⏩ */}
					<View style={styles.controls}>
						<Button
							shape="square"
							disabled={!canPlay}
							onPress={() => skipBy(-SKIP_SECONDS)}
							accessibilityLabel={`Atrás ${SKIP_SECONDS} segundos`}
							icon={
								<SymbolView
									name={{ ios: "gobackward.10", android: "replay_10", web: "replay_10" }}
									size={iconSizes.md}
									tintColor={theme.colors.ink}
								/>
							}
						/>
						<Button
							variant="accent"
							shape="square"
							size="lg"
							disabled={!canPlay}
							onPress={togglePlayback}
							accessibilityLabel={status.playing ? "Pausa" : "Reproducir"}
							icon={
								<SymbolView
									name={
										status.playing
											? { ios: "pause.fill", android: "pause", web: "pause" }
											: { ios: "play.fill", android: "play_arrow", web: "play_arrow" }
									}
									size={iconSizes.lg}
									tintColor={theme.colors.ink}
								/>
							}
						/>
						<Button
							shape="square"
							disabled={!canPlay}
							onPress={() => skipBy(SKIP_SECONDS)}
							accessibilityLabel={`Adelante ${SKIP_SECONDS} segundos`}
							icon={
								<SymbolView
									name={{ ios: "goforward.10", android: "forward_10", web: "forward_10" }}
									size={iconSizes.md}
									tintColor={theme.colors.ink}
								/>
							}
						/>
					</View>

					{/* Row 3: speed 1× / 1,5× / 2× */}
					<Segmented options={RATE_OPTIONS} value={rate} onChange={changeRate} style={styles.rates} />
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
	// Takes the free space above the dock.
	content: {
		flex: 1,
		paddingHorizontal: theme.spacing.lg,
	},
	grow: {
		flex: 1,
	},
	waveWindow: {
		flex: 1,
	},
	waveBox: {
		flex: 1,
		// Stretched sideways (the bars share the width), centered vertically.
		justifyContent: "center",
		padding: WAVE_PADDING,
		backgroundColor: theme.colors.background,
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.sm,
	},
	micIcon: {
		alignSelf: "center",
	},
	timeRow: {
		flexDirection: "row",
		justifyContent: "space-between",
	},
	infoScroll: {
		flexGrow: 0,
		flexShrink: 1,
	},
	infoContent: {
		gap: theme.spacing.md,
	},
	list: {
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.sm,
		overflow: "hidden",
	},
	row: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		padding: theme.spacing.md,
	},
	rowSeparator: {
		borderTopWidth: theme.borders.regular,
		borderTopColor: theme.colors.ink,
	},
	spreadRow: {
		flexDirection: "row",
		justifyContent: "space-between",
	},
	// ⏪ ▶ ⏩ in one centered row.
	controls: {
		flexDirection: "row",
		justifyContent: "center",
		alignItems: "center",
		gap: theme.spacing.lg,
	},
	rates: {
		alignSelf: "center",
		width: 220,
	},
});

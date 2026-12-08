import RecordingPulse from "@/components/audio/RecordingPulse";
import Waveform from "@/components/audio/Waveform";
import AppText from "@/components/ui/AppText";
import Button, { iconSizes } from "@/components/ui/Button";
import HardShadow, { pressedShift } from "@/components/ui/HardShadow";
import HomeButton from "@/components/ui/HomeButton";
import Surface from "@/components/ui/Surface";
import ThumbDock from "@/components/ui/ThumbDock";
import Window from "@/components/ui/Window";
import { useMediaLibrary } from "@/context/MediaLibraryContext";
import { getErrorMessage } from "@/hooks/useImageProcessor";
import { theme } from "@/theme";
import { dbToLevel, downsample } from "@/utils/audio";
import { getFileBytes } from "@/utils/file";
import { formatDuration } from "@/utils/format";
import { toAudioItem } from "@/utils/media";
import {
	RecordingPresets,
	requestRecordingPermissionsAsync,
	setAudioModeAsync,
	useAudioRecorder,
	useAudioRecorderState,
	type PermissionResponse,
} from "expo-audio";
import { File } from "expo-file-system";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import { Linking, Pressable, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ─── Constants ───────────────────────────────────────────────────────────────
// Defined outside the component: the hook recreates the recorder if the options change.
const RECORDING_OPTIONS = { ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true };
const STATUS_INTERVAL_MS = 100;
const MIN_DURATION_MS = 1000;
const LIVE_BARS = 30;
const WAVEFORM_POINTS = 40;
const RECORD_BUTTON_SIZE = 88;
const RECORD_SHADOW = theme.shadows.xl;
// The window takes 30 % of the free space (70 % less than filling it): stretched
// to the whole screen the level bars looked too tall. minHeight, not height, so
// the permission message still fits when it shows up.
const WINDOW_MIN_HEIGHT = "30%";
// Inner padding of the level box (taken off the measured height).
const LEVELS_PADDING = theme.spacing.sm;

// ─── Component ───────────────────────────────────────────────────────────────
export default function RecorderScreen() {
	// ─── State ───────────────────────────────────────────────────────────────────
	const insets = useSafeAreaInsets();
	const library = useMediaLibrary();
	const recorder = useAudioRecorder(RECORDING_OPTIONS);
	// Re-renders every 100 ms with isRecording, durationMillis and metering (dB).
	const recorderState = useAudioRecorderState(recorder, STATUS_INTERVAL_MS);

	const [permission, setPermission] = useState<PermissionResponse | null>(null);
	const [liveLevels, setLiveLevels] = useState<number[]>([]);
	const [saving, setSaving] = useState(false);
	const [message, setMessage] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);
	// Height of the level box: the bars grow to fill it.
	const [levelsHeight, setLevelsHeight] = useState(0);

	// Refs: values the handlers need right away, without waiting for a re-render.
	const preparing = useRef(false);
	const holding = useRef(false);
	const leaving = useRef(false);
	const samples = useRef<number[]>([]);

	// ─── Effects ─────────────────────────────────────────────────────────────────
	// On enter: ask for the microphone and allow recording. On leave: stop and discard.
	useEffect(() => {
		let active = true;
		requestRecordingPermissionsAsync()
			.then((response) => active && setPermission(response))
			.catch((e) => active && setError(getErrorMessage(e)));
		setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true }).catch(() => {});

		return () => {
			active = false;
			leaving.current = true;
			try {
				// Leaving while recording: stop it; `leaving` makes the save step discard it.
				if (recorder.getStatus().isRecording) recorder.stop().catch(() => {});
			} catch {
				// The recorder may already be released by its own hook.
			}
			// On iOS, while recording is allowed, sound comes out of the earpiece instead of the speaker.
			setAudioModeAsync({ allowsRecording: false }).catch(() => {});
		};
	}, [recorder]);

	// Every status update (100 ms) while recording adds one level sample.
	const { isRecording, durationMillis, metering } = recorderState;
	useEffect(() => {
		if (!isRecording || metering == null) return;
		const level = dbToLevel(metering);
		samples.current.push(level);
		// The samples come from the recorder hook's state, so they can only be read in an effect.
		// eslint-disable-next-line react-hooks/set-state-in-effect
		setLiveLevels((previous) => [...previous, level].slice(-LIVE_BARS));
	}, [isRecording, durationMillis, metering]);

	// ─── Handlers ────────────────────────────────────────────────────────────────
	async function askPermission() {
		try {
			setPermission(await requestRecordingPermissionsAsync());
		} catch (e) {
			setError(getErrorMessage(e));
		}
	}

	async function startRecording() {
		holding.current = true;
		// "Què passa si tocam Gravar dues vegades seguides?": while one recording is
		// being prepared or running, a second press does nothing.
		if (!permission?.granted || preparing.current || recorder.getStatus().isRecording || saving) return;

		preparing.current = true;
		setError(null);
		setMessage(null);
		samples.current = [];
		setLiveLevels([]);
		try {
			await recorder.prepareToRecordAsync();
			// Released before it was ready: it was a tap, not a hold.
			if (!holding.current) {
				setMessage("Demasiado corta");
				return;
			}
			recorder.record();
		} catch (e) {
			setError(`No se pudo grabar: ${getErrorMessage(e)}`);
		} finally {
			preparing.current = false;
		}
	}

	async function stopAndSave() {
		holding.current = false;
		if (!recorder.getStatus().isRecording) return;

		// Read before stopping: after stop() the duration is no longer reported.
		const recordedMs = recorder.getStatus().durationMillis;
		setSaving(true);
		try {
			await recorder.stop();
			const uri = recorder.uri;
			if (!uri) throw new Error("El grabador no ha devuelto ningún archivo.");

			if (recordedMs < MIN_DURATION_MS || leaving.current) {
				// Discarded: remove the temporary file instead of leaving it in the cache.
				new File(uri).delete();
				if (!leaving.current) setMessage("Demasiado corta");
				return;
			}

			const item = toAudioItem({
				uri,
				durationSec: recordedMs / 1000,
				waveform: downsample(samples.current, WAVEFORM_POINTS),
				fileSize: getFileBytes(uri),
			});
			// addItems copies the file from cache to documents/media (persistMedia) and adds it.
			const [saved] = library.addItems([item]);
			if (!saved) throw new Error("No se pudo copiar el archivo al baúl.");
			setMessage(`Guardada · ${formatDuration(recordedMs / 1000)}`);
		} catch (e) {
			if (!leaving.current) setError(`No se pudo guardar: ${getErrorMessage(e)}`);
		} finally {
			if (!leaving.current) setSaving(false);
		}
	}

	function onLevelsLayout(event: LayoutChangeEvent) {
		setLevelsHeight(Math.max(event.nativeEvent.layout.height - LEVELS_PADDING * 2, 0));
	}

	// ─── Derived values ──────────────────────────────────────────────────────────
	const granted = permission?.granted === true;
	const lastDb = metering != null && isRecording ? Math.round(metering) : null;

	// ─── Render ──────────────────────────────────────────────────────────────────
	const recordDisabled = !granted || saving;

	return (
		/* Voice recorder screen */
		<View style={[styles.screen, { paddingTop: insets.top + theme.spacing.sm }]}>
			{/* Free space, with the "grabadora.app" window centered in it */}
			<View style={styles.stage}>
				<Window title="grabadora.app" color={theme.colors.orange} containerStyle={styles.windowContainer} fill style={styles.window}>
					{/* Status row: square red dot with the heartbeat, label and counter */}
					<View style={styles.statusRow}>
						<RecordingPulse active={isRecording} />
						<AppText variant="label" tone={isRecording ? "danger" : "secondary"} style={styles.statusLabel}>
							{isRecording ? "GRABANDO" : "LISTO"}
						</AppText>
						<AppText style={styles.counter}>{formatDuration(isRecording ? durationMillis / 1000 : 0, true)}</AppText>
					</View>
					{/* Live level bars that grow with the box: ink, red on peaks */}
					<View style={styles.levels} onLayout={onLevelsLayout}>
						{levelsHeight > 0 && (
							<Waveform levels={liveLevels} height={levelsHeight} playedColor={theme.colors.ink} peakColor={theme.colors.red} />
						)}
					</View>
					<AppText variant="caption" tone="secondary" mono>
						{lastDb != null ? `${lastDb} dB` : "— dB"} · nivel en directo
					</AppText>

					{/* Messages: saved / too short, or an error */}
					{message && (
						<AppText variant="label" tone="accent">
							{message}
						</AppText>
					)}
					{error && <AppText tone="danger">{error}</AppText>}

					{/* Permission explanation */}
					{permission && !granted && (
						<View style={styles.permission}>
							<AppText tone="secondary" style={styles.centeredText}>
								{permission.canAskAgain
									? "Sin permiso de micrófono no se puede grabar."
									: "El permiso de micrófono está desactivado. Actívalo en Ajustes para grabar notas de voz."}
							</AppText>
							{/* Ask again, or go to Settings if the system will not ask again */}
							{permission.canAskAgain ? (
								<Button label="Permitir" variant="accent" onPress={askPermission} />
							) : (
								<Button label="Abrir Ajustes" variant="accent" onPress={() => Linking.openSettings()} />
							)}
						</View>
					)}
				</Window>
			</View>

			{/* Thumb zone: Home on the left, the big hold-to-record button in the middle, hint below */}
			<ThumbDock>
				<View style={styles.buttonRow}>
					{/* Side slots of equal width keep the record button centered */}
					<View style={styles.side}>
						<HomeButton />
					</View>
					<HardShadow offset={RECORD_SHADOW} radius={theme.radius.xl} hidden={recordDisabled}>
						<Pressable
							onPressIn={startRecording}
							onPressOut={stopAndSave}
							disabled={recordDisabled}
							accessibilityRole="button"
							accessibilityLabel="Mantén pulsado para grabar"
							accessibilityState={{ disabled: recordDisabled }}
							// Sinks onto its shadow while held, like the other buttons.
							style={({ pressed }) => [
								styles.recordButton,
								pressed && pressedShift(RECORD_SHADOW),
								recordDisabled && styles.disabled,
							]}
						>
							<SymbolView name={{ ios: "mic.fill", android: "mic", web: "mic" }} size={iconSizes.lg} tintColor={theme.colors.ink} />
						</Pressable>
					</HardShadow>
					<View style={styles.side} />
				</View>
				{/* Hint in a small framed box */}
				<Surface padding="sm" shadow="sm" color={theme.colors.background} containerStyle={styles.hint}>
					<AppText variant="label" style={styles.centeredText}>
						Mantén pulsado para grabar · suelta para guardar
					</AppText>
				</Surface>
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
	stage: {
		flex: 1,
		justifyContent: "center",
		paddingHorizontal: theme.spacing.lg,
	},
	windowContainer: {
		minHeight: WINDOW_MIN_HEIGHT,
	},
	window: {
		flex: 1,
	},
	statusRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: theme.spacing.sm,
	},
	// Pushes the counter to the right end of the row.
	statusLabel: {
		flex: 1,
	},
	counter: {
		fontFamily: theme.fonts.monoBold,
		fontSize: 32,
		lineHeight: 40,
		fontVariant: ["tabular-nums"],
	},
	// Grows to take the rest of the window; the bars are centered vertically.
	levels: {
		flex: 1,
		justifyContent: "center",
		padding: LEVELS_PADDING,
		backgroundColor: theme.colors.background,
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.sm,
	},
	permission: {
		alignItems: "center",
		gap: theme.spacing.md,
	},
	centeredText: {
		textAlign: "center",
	},
	buttonRow: {
		flexDirection: "row",
		alignItems: "center",
	},
	// flex-start: a column would stretch the Home button to the whole slot.
	side: {
		flex: 1,
		alignItems: "flex-start",
	},
	hint: {
		alignSelf: "center",
	},
	recordButton: {
		width: RECORD_BUTTON_SIZE,
		height: RECORD_BUTTON_SIZE,
		borderRadius: theme.radius.xl,
		borderWidth: theme.borders.thick,
		borderColor: theme.colors.ink,
		backgroundColor: theme.colors.red,
		alignItems: "center",
		justifyContent: "center",
	},
	disabled: {
		opacity: 0.5,
	},
});

import ShutterButton from "@/components/camera/ShutterButton";
import ThirdsGrid from "@/components/camera/ThirdsGrid";
import AppText from "@/components/ui/AppText";
import Button, { iconSizes } from "@/components/ui/Button";
import HomeButton from "@/components/ui/HomeButton";
import Segmented from "@/components/ui/Segmented";
import ThumbDock from "@/components/ui/ThumbDock";
import Window from "@/components/ui/Window";
import { useMediaLibrary } from "@/context/MediaLibraryContext";
import { getErrorMessage } from "@/hooks/useImageProcessor";
import { theme } from "@/theme";
import type { MediaItem } from "@/types/media";
import { getFileBytes } from "@/utils/file";
import { formatDuration } from "@/utils/format";
import { toImageItem, toVideoItem, videoMimeType } from "@/utils/media";
// expo-camera instead of the system camera (launchCameraAsync): it gives us our own
// screen, with our own controls, and can take both photos and videos from it.
import { CameraView, useCameraPermissions, useMicrophonePermissions, type CameraMode, type CameraType } from "expo-camera";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import { Linking, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ─── Constants ───────────────────────────────────────────────────────────────
const MAX_VIDEO_SEC = 60;

const MODES = [
	{ value: "picture", label: "FOTO" },
	{ value: "video", label: "VÍDEO" },
] as const;

// ─── Component ───────────────────────────────────────────────────────────────
export default function CameraScreen() {
	// ─── State ───────────────────────────────────────────────────────────────────
	const insets = useSafeAreaInsets();
	const library = useMediaLibrary();
	const [cameraPermission, requestCameraPermission] = useCameraPermissions();
	const [micPermission, requestMicPermission] = useMicrophonePermissions();
	const cameraRef = useRef<CameraView>(null);
	const startedAt = useRef(0);
	const [ready, setReady] = useState(false);
	const [mode, setMode] = useState<CameraMode>("picture");
	const [facing, setFacing] = useState<CameraType>("back");
	const [flashOn, setFlashOn] = useState(false);
	const [recording, setRecording] = useState(false);
	const [seconds, setSeconds] = useState(0);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// ─── Effects ─────────────────────────────────────────────────────────────────
	// Runs only while recording: ticks the counter, and its cleanup stops the
	// recording if the user leaves the screen (or the recording ends anyway).
	useEffect(() => {
		if (!recording) return;
		const camera = cameraRef.current;
		const timer = setInterval(() => {
			setSeconds(Math.floor((Date.now() - startedAt.current) / 1000));
		}, 250);
		return () => {
			clearInterval(timer);
			camera?.stopRecording();
		};
	}, [recording]);

	// ─── Handlers ────────────────────────────────────────────────────────────────
	// Copies the capture into the app and adds it to the chest.
	function keep(item: MediaItem) {
		const [saved] = library.addItems([item]);
		if (!saved) throw new Error("Could not copy the file into the chest.");
	}

	async function takePicture() {
		const camera = cameraRef.current;
		if (!camera || saving) return;
		setSaving(true);
		setError(null);
		try {
			const photo = await camera.takePictureAsync({ quality: 0.8 });
			keep(
				toImageItem({
					uri: photo.uri,
					width: photo.width,
					height: photo.height,
					mimeType: photo.format === "png" ? "image/png" : "image/jpeg",
					fileSize: getFileBytes(photo.uri),
				}),
			);
		} catch (e) {
			setError(`Photo failed: ${getErrorMessage(e)}`);
		} finally {
			setSaving(false);
		}
	}

	async function toggleRecording() {
		const camera = cameraRef.current;
		if (!camera) return;
		if (recording) {
			// recordAsync below resolves once the recording has really stopped.
			camera.stopRecording();
			return;
		}
		setError(null);
		startedAt.current = Date.now();
		setSeconds(0);
		setRecording(true);
		try {
			const video = await camera.recordAsync({ maxDuration: MAX_VIDEO_SEC });
			setRecording(false);
			if (!video) return;
			setSaving(true);
			keep(
				toVideoItem({
					uri: video.uri,
					// Same clock as the on-screen counter (recordAsync does not return a duration).
					durationSec: Math.round((Date.now() - startedAt.current) / 1000),
					mimeType: videoMimeType(video.uri),
					fileSize: getFileBytes(video.uri),
				}),
			);
		} catch (e) {
			setError(`Video failed: ${getErrorMessage(e)}`);
		} finally {
			setRecording(false);
			setSaving(false);
		}
	}

	async function selectMode(next: CameraMode) {
		if (next === mode || recording) return;
		setError(null);
		setFlashOn(false);
		// The microphone is only needed for video, so it is asked for here and not on entry.
		if (next === "video" && !micPermission?.granted) {
			const response = await requestMicPermission();
			if (!response.granted) setError("Microphone denied: videos will be recorded without sound.");
		}
		setMode(next);
	}

	function toggleFacing() {
		setFacing((current) => (current === "back" ? "front" : "back"));
	}

	// ─── Render ──────────────────────────────────────────────────────────────────
	// Permission still loading
	if (!cameraPermission) {
		return <View style={styles.screen} />;
	}

	if (!cameraPermission.granted) {
		return (
			/* Permission request */
			<View style={[styles.screen, { paddingTop: insets.top }]}>
				<View style={styles.permission}>
				<AppText variant="title">Cámara</AppText>
				{/* Explanation: ask again, or go to Settings if the system will not ask again */}
				{cameraPermission.canAskAgain ? (
					<>
						<AppText tone="secondary">Necesitamos la cámara para hacer fotos y vídeos de tus recuerdos.</AppText>
						<Button label="Permitir" variant="accent" onPress={requestCameraPermission} />
					</>
				) : (
					<>
						<AppText tone="secondary">
							El permiso de cámara está desactivado. Actívalo en Ajustes para usar la cámara.
						</AppText>
						<Button label="Abrir Ajustes" variant="accent" onPress={() => Linking.openSettings()} />
					</>
				)}
				</View>
				{/* Home in the thumb zone */}
				<ThumbDock>
					<HomeButton style={styles.home} />
				</ThumbDock>
			</View>
		);
	}

	const busy = saving || !ready;

	return (
		/* Camera screen */
		<View style={[styles.screen, { paddingTop: insets.top + theme.spacing.sm }]}>
			{/* Window "camara.app": REC counter in the title bar, framed viewer inside */}
			<Window
				title="camara.app"
				color={theme.colors.teal}
				right={
					recording && (
						/* REC counter in a red box (ink text, never white) */
						<View style={styles.rec}>
							<AppText variant="caption" mono accessibilityLiveRegion="polite">
								REC {formatDuration(seconds, true)}
							</AppText>
						</View>
					)
				}
				containerStyle={styles.windowContainer}
				fill
				style={styles.windowBody}
			>
				{/* Live camera preview with the dashed thirds grid */}
				<View style={styles.viewer}>
					<CameraView
						ref={cameraRef}
						style={StyleSheet.absoluteFill}
						mode={mode}
						facing={facing}
						// Photo uses the flash; video can only use the torch (a steady light).
						flash={mode === "picture" && flashOn ? "on" : "off"}
						enableTorch={mode === "video" && flashOn}
						mute={!micPermission?.granted}
						onCameraReady={() => setReady(true)}
						onMountError={(event) => setError(`Camera error: ${event.message}`)}
					/>
					<ThirdsGrid />
				</View>
			</Window>

			{/* Thumb zone: error, mode selector and the bottom bar */}
			<ThumbDock>
				{/* Error message */}
				{error && (
					<AppText variant="caption" tone="danger" style={styles.error}>
						{error}
					</AppText>
				)}

				{/* Mode selector: FOTO / VÍDEO (locked while recording) */}
				<Segmented options={MODES} value={mode} onChange={selectMode} disabled={recording} style={styles.modes} />

				{/* Bottom bar: Home, shutter, flash and switch camera */}
				<View style={styles.bottomBar}>
					{/* Back to the chest (locked while a capture is being saved) */}
					<HomeButton size="lg" disabled={saving} />

					<ShutterButton
						mode={mode}
						recording={recording}
						disabled={busy}
						onPress={mode === "picture" ? takePicture : toggleRecording}
					/>

					{/* Flash (photo) or torch (video), and switch camera */}
					<View style={styles.sideButtons}>
						<Button
							shape="square"
							variant={flashOn ? "secondary" : "default"}
							onPress={() => setFlashOn((on) => !on)}
							accessibilityLabel={mode === "picture" ? "Flash" : "Torch"}
							accessibilityState={{ checked: flashOn }}
							icon={
								<SymbolView
									name={
										mode === "picture"
											? { ios: flashOn ? "bolt.fill" : "bolt.slash.fill", android: flashOn ? "flash_on" : "flash_off", web: "flash_on" }
											: { ios: "flashlight.on.fill", android: flashOn ? "flashlight_on" : "flashlight_off", web: "flashlight_on" }
									}
									size={iconSizes.md}
									tintColor={theme.colors.ink}
								/>
							}
						/>
						<Button
							shape="square"
							onPress={toggleFacing}
							disabled={recording || saving}
							accessibilityLabel="Switch camera"
							icon={
								<SymbolView name={{ ios: "camera.rotate", android: "cameraswitch", web: "cameraswitch" }} size={iconSizes.md} tintColor={theme.colors.ink} />
							}
						/>
					</View>
				</View>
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
	permission: {
		flex: 1,
		justifyContent: "center",
		gap: theme.spacing.lg,
		paddingHorizontal: theme.spacing.xl,
	},
	windowContainer: {
		flex: 1,
		marginHorizontal: theme.spacing.lg,
	},
	windowBody: {
		flex: 1,
		padding: theme.spacing.sm,
	},
	rec: {
		paddingHorizontal: theme.spacing.xs,
		backgroundColor: theme.colors.red,
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.xs,
	},
	viewer: {
		flex: 1,
		borderWidth: theme.borders.regular,
		borderColor: theme.colors.ink,
		borderRadius: theme.radius.sm,
		backgroundColor: theme.colors.inkSoft,
		overflow: "hidden",
	},
	error: {
		textAlign: "center",
	},
	modes: {
		alignSelf: "center",
		width: 220,
	},
	bottomBar: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	sideButtons: {
		gap: theme.spacing.sm,
	},
});

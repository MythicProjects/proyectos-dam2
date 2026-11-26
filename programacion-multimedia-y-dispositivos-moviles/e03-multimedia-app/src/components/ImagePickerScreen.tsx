import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";

export default function ImagePickerScreen() {
	const [images, setImages] = useState<ImagePicker.ImagePickerAsset[]>([]);
	const [selectedIndex, setSelectedIndex] = useState(0);

	const image = images[selectedIndex] ?? null;

	const [message, setMessage] = useState<string | null>(null);

	function handleResult(result: ImagePicker.ImagePickerResult) {
		if (result.canceled) {
			setMessage("No image selected");
			return;
		}

		if (result.assets.length > 0) {
			setImages(result.assets);
			setSelectedIndex(0);
			setMessage(null);
		}
	}

	async function pickImageFromLibrary() {
		try {
			const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

			if (!permission.granted) {
				setMessage("Library permission denied. Enable it in Settings.");
				Alert.alert("Permission denied", "You do not have access to the library");
				return;
			}

			const result = await ImagePicker.launchImageLibraryAsync({
				allowsMultipleSelection: true,
				mediaTypes: ["images"],
				quality: 1,
			});

			// Result
			handleResult(result);
		} catch (error) {
			const errorMessage = error instanceof Error ? error.message : "Unknown error";
			setMessage(`Library error: ${errorMessage}`);
			Alert.alert("Library error", errorMessage);
		}
	}
	async function takePhoto() {
		try {
			const permission = await ImagePicker.requestCameraPermissionsAsync();

			if (!permission.granted) {
				setMessage("Camera permission denied. Enable it in Settings.");
				Alert.alert("Permission denied", "You do not have access to the camera");
				return;
			}

			const result = await ImagePicker.launchCameraAsync({
				quality: 0.8,
			});

			// Result
			handleResult(result);
		} catch (error) {
			const errorMessage = error instanceof Error ? error.message : "Unknown error";
			setMessage(`Camera error: ${errorMessage}`);
			Alert.alert("Camera error", errorMessage);
		}
	}

	return (
		<View style={styles.container}>
			{image && (
				<>
					<Image
						source={{ uri: image.uri }}
						style={[styles.image, { aspectRatio: image.width / image.height }]}
						resizeMode="contain"
					/>
					<View style={styles.info}>
						<Text>
							{image.width} x {image.height} px
						</Text>
						<Text>Type: {image.mimeType ?? "unknown"}</Text>
						<Text>{((image.width * image.height) / 1_000_000).toFixed(1)} MP</Text>
						{image.fileSize != null && (
							<Text>Size: {Math.round(image.fileSize / 1024)} KB</Text>
						)}
					</View>
				</>
			)}
			<View style={styles.buttonRow}>
				<Pressable onPress={pickImageFromLibrary} style={styles.button}>
					<Text style={styles.buttonText}>Pick an Image</Text>
				</Pressable>
				<Pressable onPress={takePhoto} style={styles.button}>
					<Text style={styles.buttonText}>Take a photo</Text>
				</Pressable>
			</View>
			{message && <Text style={styles.message}>{message}</Text>}
			{images.length > 1 && (
				<View style={styles.thumbnailRow}>
					{images.map((asset, index) => (
						<Pressable key={asset.uri} onPress={() => setSelectedIndex(index)}>
							<Image
								source={{ uri: asset.uri }}
								style={[styles.thumbnail, index === selectedIndex && styles.thumbnailSelected]}
							/>
						</Pressable>
					))}
				</View>
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
		gap: 16,
	},
	buttonRow: {
		flexDirection: "row",
		gap: 12,
	},
	button: {
		paddingVertical: 12,
		paddingHorizontal: 20,
		borderRadius: 8,
		backgroundColor: "#2563eb",
	},
	buttonText: {
		color: "#fff",
		fontWeight: "600",
	},
	image: {
		width: 600,
	},
	thumbnailRow: {
		flexDirection: "row",
		gap: 8,
	},
	thumbnail: {
		width: 80,
		height: 80,
		borderRadius: 6,
		borderWidth: 2,
		borderColor: "transparent",
	},
	thumbnailSelected: {
		borderColor: "#2563eb",
	},
	message: {
		color: "#dc2626",
		textAlign: "center",
		paddingHorizontal: 16,
	},
	info: {
		alignItems: "center",
		gap: 4,
	},
});

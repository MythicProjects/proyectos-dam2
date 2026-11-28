import type { GalleryImage } from "@/types/media";
import { toGalleryImage } from "@/utils/media";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Alert } from "react-native";

type Options = {
	/** Receives the newly picked images, already converted to GalleryImage. */
	onImages: (images: GalleryImage[]) => void;
};

function toErrorMessage(error: unknown): string {
	return error instanceof Error ? error.message : "Unknown error";
}

/**
 * The only module that depends on expo-image-picker. Handles permissions,
 * launching the library/camera and the three non-success outcomes:
 * canceled, permission denied and exception.
 */
export function useImagePicker({ onImages }: Options) {
	const [message, setMessage] = useState<string | null>(null);

	function handleResult(result: ImagePicker.ImagePickerResult) {
		if (result.canceled) {
			setMessage("No image selected");
			return;
		}

		if (result.assets.length > 0) {
			onImages(result.assets.map((asset) => toGalleryImage(asset)));
			setMessage(null);
		}
	}

	async function pickFromLibrary() {
		try {
			const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

			if (!permission.granted) {
				setMessage("Library permission denied. Enable it in Settings.");
				Alert.alert("Permission denied", "You do not have access to the library");
				return;
			}

			const result = await ImagePicker.launchImageLibraryAsync({
				mediaTypes: ["images"],
				allowsMultipleSelection: true,
				selectionLimit: 3,
				quality: 1,
			});

			handleResult(result);
		} catch (error) {
			const errorMessage = toErrorMessage(error);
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

			const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });

			handleResult(result);
		} catch (error) {
			const errorMessage = toErrorMessage(error);
			setMessage(`Camera error: ${errorMessage}`);
			Alert.alert("Camera error", errorMessage);
		}
	}

	function clearMessage() {
		setMessage(null);
	}

	return { message, clearMessage, pickFromLibrary, takePhoto };
}

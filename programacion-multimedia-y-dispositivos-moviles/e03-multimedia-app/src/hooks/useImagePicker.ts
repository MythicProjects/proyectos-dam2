import type { MediaItem } from "@/types/media";
import { fromPickedAsset } from "@/utils/media";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Alert } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Options = {
	onItems: (items: MediaItem[]) => void;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
function toErrorMessage(error: unknown): string {
	return error instanceof Error ? error.message : "Unknown error";
}

export function useImagePicker({ onItems }: Options) {
	// ─── State ───────────────────────────────────────────────────────────────────
	const [message, setMessage] = useState<string | null>(null);

	// ─── Actions ─────────────────────────────────────────────────────────────────
	function handleResult(result: ImagePicker.ImagePickerResult) {
		if (result.canceled) {
			setMessage("Nothing selected");
			return;
		}

		if (result.assets.length > 0) {
			onItems(result.assets.map(fromPickedAsset));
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
				mediaTypes: ["images", "videos"],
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

	function clearMessage() {
		setMessage(null);
	}

	// ─── Return ──────────────────────────────────────────────────────────────────
	return { message, clearMessage, pickFromLibrary };
}

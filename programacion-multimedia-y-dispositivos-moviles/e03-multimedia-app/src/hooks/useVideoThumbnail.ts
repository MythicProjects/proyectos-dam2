import { createVideoPlayer, type VideoThumbnail } from "expo-video";
import { useEffect, useState } from "react";
import { Platform } from "react-native";

// ─── Cache ───────────────────────────────────────────────────────────────────
// One thumbnail per video URI, shared by every cell: scrolling back does not regenerate it.
const cache = new Map<string, Promise<VideoThumbnail | null>>();

const THUMB_MAX_WIDTH = 400;
const THUMB_TIME_SEC = 0.5;

// Android workaround: expo-video builds the thumbnail path by just stripping "file://",
// without percent-decoding it. Paths with escaped characters (e.g. Expo Go's
// "%40anonymous%2F..." folder, encoded as "%2540...") then "do not exist".
// This player is only used for thumbnails, so handing it the decoded path is safe.
function thumbnailSourceUri(uri: string): string {
	if (Platform.OS !== "android" || !uri.startsWith("file://")) return uri;
	try {
		return `file://${decodeURIComponent(uri.slice("file://".length))}`;
	} catch {
		return uri;
	}
}

async function generate(uri: string): Promise<VideoThumbnail | null> {
	// A throwaway player: it is not tied to a component, so it must be released by hand.
	const player = createVideoPlayer(null);
	try {
		await player.replaceAsync(thumbnailSourceUri(uri));
		const [thumb] = await player.generateThumbnailsAsync(THUMB_TIME_SEC, { maxWidth: THUMB_MAX_WIDTH });
		return thumb ?? null;
	} catch (e) {
		console.warn("[useVideoThumbnail] could not generate thumbnail", e);
		return null;
	} finally {
		player.release();
	}
}

function getThumbnail(uri: string): Promise<VideoThumbnail | null> {
	let pending = cache.get(uri);
	if (!pending) {
		pending = generate(uri);
		cache.set(uri, pending);
		// Failed attempts are not cached, so they can be retried later.
		pending.then((t) => t === null && cache.delete(uri));
	}
	return pending;
}

// ─── Hook ────────────────────────────────────────────────────────────────────
// Returns a frame of the video (or null while loading / on error), usable as an expo-image source.
// A null uri means "no thumbnail wanted" (for example, HLS streams).
export function useVideoThumbnail(uri: string | null): VideoThumbnail | null {
	// Remember which URI the thumbnail belongs to, so a stale one is never shown after the URI changes.
	const [state, setState] = useState<{ uri: string; thumb: VideoThumbnail | null } | null>(null);

	useEffect(() => {
		if (uri == null) return;
		let active = true;
		getThumbnail(uri).then((thumb) => active && setState({ uri, thumb }));
		return () => {
			active = false;
		};
	}, [uri]);

	return uri != null && state?.uri === uri ? state.thumb : null;
}

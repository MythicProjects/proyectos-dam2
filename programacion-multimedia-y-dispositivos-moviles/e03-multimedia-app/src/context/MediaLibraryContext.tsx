import { useMediaItems } from "@/hooks/useMediaItems";
import { createContext, use, type ReactNode } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────
type MediaLibrary = ReturnType<typeof useMediaItems>;

// ─── Context ─────────────────────────────────────────────────────────────────
const MediaLibraryContext = createContext<MediaLibrary | null>(null);

// ─── Provider ────────────────────────────────────────────────────────────────
// Context instead of calling the hook per screen: the chest, the camera and the
// video viewer are different routes, and they must share ONE list of memories.
export function MediaLibraryProvider({ children }: { children: ReactNode }) {
	const library = useMediaItems();
	return <MediaLibraryContext value={library}>{children}</MediaLibraryContext>;
}

// ─── Consumer hook ───────────────────────────────────────────────────────────
export function useMediaLibrary(): MediaLibrary {
	const library = use(MediaLibraryContext);
	if (!library) throw new Error("useMediaLibrary must be used inside MediaLibraryProvider");
	return library;
}

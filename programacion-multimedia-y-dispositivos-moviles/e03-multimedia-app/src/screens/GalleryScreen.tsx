import AddMediaFab from "@/components/AddMediaFab";
import EmptyGallery from "@/components/gallery/EmptyGallery";
import MonthSection from "@/components/gallery/MonthSection";
import SelectionBar from "@/components/gallery/SelectionBar";
import AppHeader from "@/components/ui/AppHeader";
import AppText from "@/components/ui/AppText";
import { buttonSizes } from "@/components/ui/Button";
import Surface from "@/components/ui/Surface";
import { useMediaLibrary } from "@/context/MediaLibraryContext";
import { useImagePicker } from "@/hooks/useImagePicker";
import { useSelection } from "@/hooks/useSelection";
import ImageEditorScreen from "@/screens/ImageEditorScreen";
import { theme } from "@/theme";
import { groupByMonth } from "@/utils/groupByMonth";
import { router } from "expo-router";
import { useEffect, useMemo } from "react";
import { Alert, BackHandler, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ─── Constants ───────────────────────────────────────────────────────────────
const PADDING = theme.spacing.md;
// 8 px between cells, so each hard shadow stays visible.
const GAP = theme.spacing.sm;
const FAB_CLEARANCE = buttonSizes.lg + theme.spacing.xl * 2;

// ─── Component ───────────────────────────────────────────────────────────────
export default function GalleryScreen() {
	// ─── State ───────────────────────────────────────────────────────────────────
	const { width } = useWindowDimensions();
	const insets = useSafeAreaInsets();
	const library = useMediaLibrary();
	const picker = useImagePicker({ onItems: library.addItems });
	const selection = useSelection();

	// ─── Derived values ──────────────────────────────────────────────────────────
	const months = useMemo(() => groupByMonth(library.items), [library.items]);
	const contentWidth = width - PADDING * 2;
	const { isSelecting, clear } = selection;

	// ─── Effects ─────────────────────────────────────────────────────────────────
	useEffect(() => {
		if (!isSelecting) return;
		const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
			clear();
			return true;
		});
		return () => subscription.remove();
	}, [isSelecting, clear]);

	// ─── Handlers ────────────────────────────────────────────────────────────────
	function handlePress(id: string) {
		if (isSelecting) {
			selection.toggle(id);
			return;
		}
		const item = library.items.find((candidate) => candidate.id === id);
		if (!item) return;
		// Each type opens in its own place; the switch makes TypeScript check every case.
		switch (item.type) {
			case "image":
				library.select(id);
				break;
			case "video":
				router.push({ pathname: "/video/[id]", params: { id } });
				break;
			case "audio":
				router.push({ pathname: "/audio/[id]", params: { id } });
				break;
		}
	}

	function handleLongPress(id: string) {
		selection.toggle(id);
	}

	function confirmDelete() {
		const ids = [...selection.selectedIds];
		const count = ids.length;
		Alert.alert(`Delete ${count} ${count === 1 ? "memory" : "memories"}?`, "This cannot be undone.", [
			{ text: "Cancel", style: "cancel" },
			{
				text: "Delete",
				style: "destructive",
				onPress: () => {
					library.removeItems(ids);
					selection.clear();
				},
			},
		]);
	}

	const message = picker.message ?? library.storageError;
	function dismissMessage() {
		picker.clearMessage();
		library.clearStorageError();
	}

	// ─── Render ──────────────────────────────────────────────────────────────────
	return (
		/* Memory chest screen */
		<View style={[styles.container, { paddingTop: insets.top }]}>
			{/* Brand header: icon, name and stripes */}
			<AppHeader />

			{/* Selection bar (only while selecting) */}
			{isSelecting && (
				<SelectionBar count={selection.selectedIds.size} onCancel={clear} onDelete={confirmDelete} />
			)}

			{/* Chest body */}
			<View style={styles.body}>
				{/* Error message (tap to dismiss) */}
				{message && (
					<Pressable style={styles.messageWrapper} onPress={dismissMessage} accessibilityRole="alert">
						<Surface padding="md" shadow="sm" color={theme.colors.background} style={styles.message}>
							<AppText tone="danger" style={styles.messageText}>
								{message}
							</AppText>
							<AppText tone="danger" variant="label">
								✕
							</AppText>
						</Surface>
					</Pressable>
				)}

				{/* Empty hint or month list */}
				{months.length === 0 ? (
					<EmptyGallery />
				) : (
					<ScrollView
						contentContainerStyle={[styles.content, { paddingBottom: FAB_CLEARANCE + insets.bottom }]}
					>
						{/* Month sections */}
						{months.map((month) => (
							<MonthSection
								key={month.key}
								title={month.title}
								items={month.items}
								width={contentWidth}
								gap={GAP}
								onPress={handlePress}
								onLongPress={handleLongPress}
								isSelected={selection.isSelected}
							/>
						))}
					</ScrollView>
				)}
			</View>

			{/* Add button (hidden while selecting) */}
			{!isSelecting && (
				<AddMediaFab
					onPickLibrary={picker.pickFromLibrary}
					onOpenCamera={() => router.push("/camera")}
					onAddLink={() => router.push("/add-link")}
					onOpenRecorder={() => router.push("/record")}
					bottomInset={insets.bottom}
				/>
			)}

			{/* Image editor (when an image is open) */}
			{library.selectedImage && (
				<ImageEditorScreen
					key={library.selectedImage.id}
					image={library.selectedImage}
					onClose={library.clearSelection}
					onSave={library.addItems}
				/>
			)}
		</View>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: theme.colors.background,
	},
	body: {
		flex: 1,
	},
	content: {
		padding: PADDING,
		gap: theme.spacing.xl,
	},
	messageWrapper: {
		marginHorizontal: PADDING,
		marginTop: PADDING,
	},
	message: {
		flexDirection: "row",
		alignItems: "center",
		gap: theme.spacing.md,
	},
	messageText: {
		flex: 1,
	},
});

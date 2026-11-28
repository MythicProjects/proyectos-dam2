import AddMediaFab from "@/components/AddMediaFab";
import ImageDetailModal from "@/components/detail/ImageDetailModal";
import EmptyGallery from "@/components/gallery/EmptyGallery";
import MonthSection from "@/components/gallery/MonthSection";
import AppText from "@/components/ui/AppText";
import AuroraBackground from "@/components/ui/AuroraBackground";
import { buttonSizes } from "@/components/ui/Button";
import Surface from "@/components/ui/Surface";
import { useGallery } from "@/hooks/useGallery";
import { useImagePicker } from "@/hooks/useImagePicker";
import { theme } from "@/theme";
import { groupByMonth } from "@/utils/groupByMonth";
import { useHeaderHeight } from "expo-router/react-navigation";
import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const PADDING = theme.spacing.md;
const GAP = theme.spacing.xs;
// Room for the FAB (its size plus its offset from the bottom edge, twice).
const FAB_CLEARANCE = buttonSizes.lg + theme.spacing.xl * 2;

/** Composition only: state lives in hooks, rendering in components. */
export default function GalleryScreen() {
	const { width } = useWindowDimensions();
	const insets = useSafeAreaInsets();
	// The header is transparent and drawn over the screen: start below it.
	const headerHeight = useHeaderHeight();
	const gallery = useGallery();
	const picker = useImagePicker({ onImages: gallery.addImages });

	const months = useMemo(() => groupByMonth(gallery.images), [gallery.images]);
	const contentWidth = width - PADDING * 2;

	return (
		<View style={styles.container}>
			{/* Once, behind everything (header included), never inside the list. */}
			<AuroraBackground />

			<View style={[styles.body, { paddingTop: headerHeight }]}>
				{picker.message && (
					<Pressable style={styles.messageWrapper} onPress={picker.clearMessage} accessibilityRole="alert">
						<Surface padding="md" style={styles.message}>
							<AppText tone="danger" style={styles.messageText}>
								{picker.message}
							</AppText>
							<AppText tone="danger" variant="subtitle">
								✕
							</AppText>
						</Surface>
					</Pressable>
				)}

				{months.length === 0 ? (
					<EmptyGallery />
				) : (
					<ScrollView
						contentContainerStyle={[styles.content, { paddingBottom: FAB_CLEARANCE + insets.bottom }]}
					>
						{months.map((month) => (
							<MonthSection
								key={month.key}
								title={month.title}
								images={month.images}
								width={contentWidth}
								gap={GAP}
								onSelect={gallery.select}
							/>
						))}
					</ScrollView>
				)}
			</View>

			<AddMediaFab
				onPickLibrary={picker.pickFromLibrary}
				onTakePhoto={picker.takePhoto}
				bottomInset={insets.bottom}
			/>

			<ImageDetailModal image={gallery.selectedImage} onClose={gallery.clearSelection} />
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
	body: {
		flex: 1,
	},
	content: {
		padding: PADDING,
		gap: theme.spacing.xl,
	},
	// In the layout flow (not an overlay) so it never covers gallery cells.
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

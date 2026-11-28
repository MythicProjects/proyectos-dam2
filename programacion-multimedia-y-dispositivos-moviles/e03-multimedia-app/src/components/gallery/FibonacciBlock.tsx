import { theme } from "@/theme";
import type { GalleryImage } from "@/types/media";
import { fibonacciLayout } from "@/utils/fibonacciLayout";
import { memo, useMemo } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";

type Props = {
	images: GalleryImage[];
	width: number;
	gap: number;
	onSelect: (id: string) => void;
};

type CellProps = {
	image: GalleryImage;
	x: number;
	y: number;
	width: number;
	height: number;
	onSelect: (id: string) => void;
};

// Memoized so adding images to another month does not re-render this cell.
const Cell = memo(function Cell({ image, x, y, width, height, onSelect }: CellProps) {
	return (
		<Pressable
			style={[styles.cell, { left: x, top: y, width, height }]}
			onPress={() => onSelect(image.id)}
			accessibilityRole="imagebutton"
			accessibilityLabel="Open image details"
		>
			<Image source={{ uri: image.uri }} style={styles.image} resizeMode="cover" />
		</Pressable>
	);
});

export default function FibonacciBlock({ images, width, gap, onSelect }: Props) {
	// Layout depends only on how many images there are, not on which ones.
	const layout = useMemo(() => fibonacciLayout(images.length, width, gap), [images.length, width, gap]);

	return (
		<View style={{ width, height: layout.height }}>
			{images.map((image, index) => {
				const item = layout.items[index];
				return (
					<Cell
						key={image.id}
						image={image}
						x={item.x}
						y={item.y}
						width={item.width}
						height={item.height}
						onSelect={onSelect}
					/>
				);
			})}
		</View>
	);
}

const styles = StyleSheet.create({
	// No border or shadow on purpose: a gallery can hold hundreds of cells.
	// Shape comes from the radius; the surface tint shows while loading.
	cell: {
		position: "absolute",
		borderRadius: theme.radius.sm,
		overflow: "hidden",
		backgroundColor: theme.colors.surface,
	},
	image: {
		width: "100%",
		height: "100%",
	},
});

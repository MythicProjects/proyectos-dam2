import type { MediaItem } from "@/types/media";
import { fibonacciLayout } from "@/utils/fibonacciLayout";
import { useMemo } from "react";
import { View } from "react-native";
import MediaCell from "./MediaCell";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	items: MediaItem[];
	width: number;
	gap: number;
	onPress: (id: string) => void;
	onLongPress: (id: string) => void;
	isSelected: (id: string) => boolean;
};

// ─── Component ───────────────────────────────────────────────────────────────
export default function FibonacciBlock({ items, width, gap, onPress, onLongPress, isSelected }: Props) {
	const layout = useMemo(() => fibonacciLayout(items.length, width, gap), [items.length, width, gap]);

	return (
		/* Mosaic block */
		<View style={{ width, height: layout.height }}>
			{/* Positioned memory cells */}
			{items.map((item, index) => {
				const cell = layout.items[index];
				return (
					<MediaCell
						key={item.id}
						item={item}
						x={cell.x}
						y={cell.y}
						width={cell.width}
						height={cell.height}
						selected={isSelected(item.id)}
						onPress={onPress}
						onLongPress={onLongPress}
					/>
				);
			})}
		</View>
	);
}

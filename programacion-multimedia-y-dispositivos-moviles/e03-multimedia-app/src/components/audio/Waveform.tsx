import { theme } from "@/theme";
import { StyleSheet, View } from "react-native";

// ─── Types ───────────────────────────────────────────────────────────────────
type Props = {
	levels: readonly number[];
	height: number;
	// 0–1: bars before this point use `playedColor`, the rest `restColor`.
	progress?: number;
	playedColor?: string;
	restColor?: string;
	// Optional color for loud bars (level ≥ PEAK_LEVEL), e.g. red in the recorder.
	peakColor?: string;
};

// ─── Constants ───────────────────────────────────────────────────────────────
// Silence still shows a thin bar, so the waveform never looks empty.
const MIN_BAR_HEIGHT = 2;
const PEAK_LEVEL = 0.8;

// ─── Component ───────────────────────────────────────────────────────────────
// Plain bars (one View each): enough for ~40 values and no drawing library needed.
export default function Waveform({
	levels,
	height,
	progress = 1,
	playedColor = theme.colors.ink,
	restColor = theme.colors.aqua,
	peakColor,
}: Props) {
	function barColor(level: number, index: number): string {
		if (peakColor && level >= PEAK_LEVEL) return peakColor;
		// A bar counts as played once the progress passes its start.
		return index / levels.length < progress ? playedColor : restColor;
	}

	return (
		/* Row of bars, centered vertically */
		<View style={[styles.row, { height }]}>
			{levels.map((level, index) => (
				<View
					key={index}
					style={[styles.bar, { height: Math.max(level * height, MIN_BAR_HEIGHT), backgroundColor: barColor(level, index) }]}
				/>
			))}
		</View>
	);
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	row: {
		flexDirection: "row",
		alignItems: "center",
		gap: 2,
	},
	// Square bars, in line with the retro look.
	bar: {
		flex: 1,
	},
});

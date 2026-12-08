// ─── Levels ──────────────────────────────────────────────────────────────────
// The recorder gives the level in decibels: 0 dB is the loudest, and very quiet
// sound goes down to about −160. Below −60 dB it is basically silence for a voice.
const MIN_DB = -60;

// −60 dB (or lower) → 0, 0 dB → 1, linear in between.
export function dbToLevel(db: number): number {
	const level = (db - MIN_DB) / -MIN_DB;
	return Math.min(Math.max(level, 0), 1);
}

// ─── Waveform ────────────────────────────────────────────────────────────────
// Reduces many samples to `count` values by averaging each group, so a long
// recording still fits in a small JSON and a fixed number of bars.
export function downsample(samples: readonly number[], count: number): number[] {
	if (samples.length <= count) return [...samples];
	const result: number[] = [];
	const groupSize = samples.length / count;
	for (let i = 0; i < count; i++) {
		const start = Math.floor(i * groupSize);
		const end = Math.floor((i + 1) * groupSize);
		let sum = 0;
		for (let j = start; j < end; j++) sum += samples[j];
		result.push(sum / (end - start));
	}
	return result;
}

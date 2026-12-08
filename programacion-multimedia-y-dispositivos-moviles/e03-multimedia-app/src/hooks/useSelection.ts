import { useCallback, useState } from "react";

export function useSelection() {
	// ─── State ───────────────────────────────────────────────────────────────────
	const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());

	// ─── Actions ─────────────────────────────────────────────────────────────────
	const toggle = useCallback((id: string) => {
		setSelectedIds((previous) => {
			const next = new Set(previous);
			if (next.has(id)) {
				next.delete(id);
			} else {
				next.add(id);
			}
			return next;
		});
	}, []);

	const clear = useCallback(() => setSelectedIds(new Set()), []);

	const isSelected = (id: string) => selectedIds.has(id);

	// ─── Return ──────────────────────────────────────────────────────────────────
	return {
		selectedIds,
		isSelecting: selectedIds.size > 0,
		isSelected,
		toggle,
		clear,
	};
}

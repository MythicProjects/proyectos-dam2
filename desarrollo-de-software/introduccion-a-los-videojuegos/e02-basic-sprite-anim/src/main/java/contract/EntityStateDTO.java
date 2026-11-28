package contract;

/** One entity in one frame: its center, rotation in degrees and scale. Immutable. */
public record EntityStateDTO(int entityId, double x, double y, double rotation, double scale) {}

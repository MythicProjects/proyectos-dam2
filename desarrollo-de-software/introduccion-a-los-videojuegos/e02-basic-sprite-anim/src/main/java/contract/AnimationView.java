package contract;

/** Where one entity is drawn: its center, rotation in degrees and scale. Immutable. */
public record AnimationView(int entityId, double x, double y, double rotation, double scale) {}

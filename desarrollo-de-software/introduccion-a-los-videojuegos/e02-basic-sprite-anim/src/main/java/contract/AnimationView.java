package contract;

/** Where and how big one entity is drawn. Immutable. */
public record AnimationView(int entityId, int x, int y, int scale) {}

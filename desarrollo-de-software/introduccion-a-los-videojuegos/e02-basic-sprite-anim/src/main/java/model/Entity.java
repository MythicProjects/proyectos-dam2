package model;

/** One entity of the world: where it is and how big. No images. */
final class Entity {

    private final int id;
    private final String assetId;
    private final int x;
    private final int y;
    private volatile int scale;

    Entity(int id, String assetId, int x, int y, int scale) {
        this.id = id;
        this.assetId = assetId;
        this.x = x;
        this.y = y;
        this.scale = scale;
    }

    int id() { return this.id; }
    String assetId() { return this.assetId; }
    int x() { return this.x; }
    int y() { return this.y; }
    int scale() { return this.scale; }

    void setScale(int scale) { this.scale = scale; }
}

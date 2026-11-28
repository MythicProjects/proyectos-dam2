package model;

import contract.EntityStateDTO;
import contract.EntityType;

/** One entity of the world: its center, rotation and scale, always kept inside the world. No images. */
final class Entity {

    private final int id;
    private final String assetId;
    private final MovementController movement;
    private final int baseWidth;            // size of one frame, in pixels
    private final int baseHeight;
    private final double worldWidth;
    private final double worldHeight;
    private final double startX;
    private final double startY;
    private final double startRotation;
    private final double startScale;

    // Guarded by this: they change together and must never be seen half-updated
    private double x;
    private double y;
    private double rotation;                // degrees
    private double scale;

    Entity(int id, String assetId, MovementController movement, int baseWidth, int baseHeight,
            double worldWidth, double worldHeight, double x, double y, double rotation, double scale) {
        this.id = id;
        this.assetId = assetId;
        this.movement = movement;
        this.baseWidth = baseWidth;
        this.baseHeight = baseHeight;
        this.worldWidth = worldWidth;
        this.worldHeight = worldHeight;
        this.startX = x;
        this.startY = y;
        this.startRotation = rotation;
        this.startScale = scale;
        reset();
    }

    int id() { return this.id; }
    String assetId() { return this.assetId; }
    EntityType type() { return this.movement.type(); }
    MovementController movement() { return this.movement; }
    double worldWidth() { return this.worldWidth; }
    double worldHeight() { return this.worldHeight; }

    synchronized double x() { return this.x; }
    synchronized double y() { return this.y; }

    synchronized EntityStateDTO state() {
        return new EntityStateDTO(this.id, this.x, this.y, this.rotation, this.scale);
    }

    void update(double seconds) {
        this.movement.update(this, seconds);
    }

    synchronized void moveBy(double dx, double dy) {
        this.x += dx;
        this.y += dy;
        keepInside();
    }

    synchronized void setPosition(double x, double y) {
        this.x = x;
        this.y = y;
        keepInside();
    }

    synchronized void setRotation(double degrees) {
        this.rotation = degrees;
        keepInside();
    }

    synchronized void setScale(double scale) {
        this.scale = scale;
        keepInside();
    }

    synchronized void reset() {
        this.x = this.startX;
        this.y = this.startY;
        this.rotation = this.startRotation;
        this.scale = this.startScale;
        keepInside();
    }

    /** Moves the center so that the rotated and scaled bounding box stays inside the world. */
    private void keepInside() {
        double width = this.baseWidth * this.scale;
        double height = this.baseHeight * this.scale;
        double radians = Math.toRadians(this.rotation);
        double cos = Math.abs(Math.cos(radians));
        double sin = Math.abs(Math.sin(radians));
        double halfWidth = (width * cos + height * sin) / 2;
        double halfHeight = (width * sin + height * cos) / 2;
        this.x = limit(this.x, halfWidth, this.worldWidth);
        this.y = limit(this.y, halfHeight, this.worldHeight);
    }

    private static double limit(double center, double half, double size) {
        if (2 * half >= size) {
            return size / 2;                // bigger than the world: keep it centered
        }
        return Math.clamp(center, half, size - half);
    }
}

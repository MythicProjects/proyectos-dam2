package model;

import contract.Arrow;
import contract.EntityType;

/** Moves at a constant speed while the arrow keys are held down. */
public final class PlayerMovement implements MovementController {

    private final double speed;             // pixels per second

    // Written by Swing, read by the movement thread
    private volatile boolean up;
    private volatile boolean down;
    private volatile boolean left;
    private volatile boolean right;

    public PlayerMovement(double speed) {
        if (speed <= 0) {
            throw new IllegalArgumentException("speed must be positive: " + speed);
        }
        this.speed = speed;
    }

    void setArrow(Arrow arrow, boolean pressed) {
        switch (arrow) {
            case UP -> this.up = pressed;
            case DOWN -> this.down = pressed;
            case LEFT -> this.left = pressed;
            case RIGHT -> this.right = pressed;
        }
    }

    @Override
    public EntityType type() { return EntityType.PLAYER; }

    @Override
    public void update(Entity entity, double seconds) {
        int dx = (this.right ? 1 : 0) - (this.left ? 1 : 0);
        int dy = (this.down ? 1 : 0) - (this.up ? 1 : 0);
        if (dx == 0 && dy == 0) {
            return;
        }
        double step = this.speed * seconds / Math.hypot(dx, dy);    // same speed on diagonals
        entity.moveBy(dx * step, dy * step);
    }
}

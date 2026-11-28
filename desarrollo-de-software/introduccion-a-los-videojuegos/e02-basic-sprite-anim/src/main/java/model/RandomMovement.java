package model;

import java.util.Random;

import contract.EntityType;

/** Walks at a constant speed towards a random point of the world, then picks another one. */
public final class RandomMovement implements MovementController {

    private final double speed;             // pixels per second
    private final Random random = new Random();

    // Only used by the entity's movement thread
    private double targetX;
    private double targetY;
    private boolean hasTarget;

    public RandomMovement(double speed) {
        if (speed <= 0) {
            throw new IllegalArgumentException("speed must be positive: " + speed);
        }
        this.speed = speed;
    }

    @Override
    public EntityType type() { return EntityType.RANDOM; }

    @Override
    public void update(Entity entity, double seconds) {
        if (!this.hasTarget) {
            this.targetX = this.random.nextDouble() * entity.worldWidth();
            this.targetY = this.random.nextDouble() * entity.worldHeight();
            this.hasTarget = true;
        }
        double dx = this.targetX - entity.x();
        double dy = this.targetY - entity.y();
        double distance = Math.hypot(dx, dy);
        double step = this.speed * seconds;
        if (distance <= step) {
            entity.moveBy(dx, dy);
            this.hasTarget = false;
            return;
        }
        entity.moveBy(dx / distance * step, dy / distance * step);
        if (Math.hypot(this.targetX - entity.x(), this.targetY - entity.y()) >= distance) {
            this.hasTarget = false;         // the edge of the world stopped it
        }
    }
}

package model;

import contract.Direction;
import contract.EntityStateDTO;

final class Entity implements Runnable {
    private static final long TICK_MS = 5;

    // --- collision box: the feet of a 16x16 sprite
    private static final int SPRITE_SIZE = 16;
    private static final int FEET_INSET_X = 3;
    private static final int FEET_TOP = 8;
    private static final int FEET_WIDTH = SPRITE_SIZE - 2 * FEET_INSET_X;
    private static final int FEET_HEIGHT = SPRITE_SIZE - FEET_TOP;

    private final int id;
    private final String assetId;
    private final Walkable terrain;
    private final DirectionController controller;
    private final Runnable onBump;

    private volatile Direction facing;
    private volatile EntityState state;
    private volatile double px;
    private volatile double py;
    private volatile double speed;

    private boolean wasBlocked;

    // ------------------------------------------------------------------
    // Construction
    // ------------------------------------------------------------------

    // --- onBump runs once per bump; the controller hears about every blocked tick
    Entity(int id, String assetId, double x, double y, DirectionController controller,
           Walkable terrain, double speed, Runnable onBump) {
        if (assetId == null || assetId.isBlank()) {
            throw new IllegalArgumentException("Entity " + id + " needs an assetId");
        }
        if (speed < 0) {
            throw new IllegalArgumentException("Speed cannot be negative: " + speed);
        }
        this.id = id;
        this.assetId = assetId;
        this.px = x;
        this.py = y;
        this.controller = controller;
        this.facing = controller.direction();
        this.state = controller.walking() ? EntityState.WALK : EntityState.IDLE;
        this.terrain = terrain;
        this.speed = speed;
        this.onBump = onBump;
    }

    // ------------------------------------------------------------------
    // Lifecycle
    // ------------------------------------------------------------------

    void start() {
        Thread thread = new Thread(this, "Movement " + this.id + " " + this.assetId);
        thread.setDaemon(true);
        thread.start();
    }

    // --- movement thread runs this loop: the controller decides, the entity moves by elapsed time
    @Override
    public void run() {
        long previous = System.nanoTime();

        while (!Thread.currentThread().isInterrupted()) {
            long now = System.nanoTime();
            double elapsedSeconds = (now - previous) / 1_000_000_000.0;
            previous = now;

            this.controller.update(elapsedSeconds);
            this.facing = this.controller.direction();
            boolean walking = this.controller.walking();
            this.state = walking ? EntityState.WALK : EntityState.IDLE;

            if (walking) {
                step(elapsedSeconds);
            } else {
                this.wasBlocked = false;
            }

            try {
                Thread.sleep(TICK_MS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return;
            }
        }
    }

    // ------------------------------------------------------------------
    // Queries
    // ------------------------------------------------------------------

    int id() { return this.id; }
    String assetId() { return this.assetId; }
    double speed() { return this.speed; }

    // --- render thread calls this through the model
    EntityStateDTO snapshot() {
        return new EntityStateDTO(this.id, this.px, this.py, this.facing, this.state == EntityState.WALK);
    }

    // ------------------------------------------------------------------
    // Commands
    // ------------------------------------------------------------------

    // --- Swing thread calls this (slider)
    void setSpeed(double speed) {
        if (speed < 0) {
            throw new IllegalArgumentException("Speed cannot be negative: " + speed);
        }
        this.speed = speed;
    }

    // ------------------------------------------------------------------
    // Internals
    // ------------------------------------------------------------------

    // --- movement thread calls this: moves each axis only if the feet fit
    private void step(double elapsedSeconds) {
        double distance = this.speed * elapsedSeconds;
        double dx = 0;
        double dy = 0;
        switch (this.facing) {
            case UP -> dy = -distance;
            case DOWN -> dy = distance;
            case LEFT -> dx = -distance;
            case RIGHT -> dx = distance;
        }

        boolean blocked = false;
        if (dx != 0) {
            if (this.terrain.isFree(this.px + dx + FEET_INSET_X, this.py + FEET_TOP, FEET_WIDTH, FEET_HEIGHT)) {
                this.px += dx;
            } else {
                blocked = true;
            }
        }
        if (dy != 0) {
            if (this.terrain.isFree(this.px + FEET_INSET_X, this.py + dy + FEET_TOP, FEET_WIDTH, FEET_HEIGHT)) {
                this.py += dy;
            } else {
                blocked = true;
            }
        }

        if (blocked) {
            this.controller.onBlocked();
            if (!this.wasBlocked) {
                this.onBump.run();
            }
        }
        this.wasBlocked = blocked;
    }
}

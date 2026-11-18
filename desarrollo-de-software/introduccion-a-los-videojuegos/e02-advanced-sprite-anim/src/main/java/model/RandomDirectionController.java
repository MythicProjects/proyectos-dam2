package model;

import java.util.Random;

import contract.Direction;

final class RandomDirectionController implements DirectionController {
    private static final double MIN_WALK_SECONDS = 1.0;
    private static final double MAX_WALK_SECONDS = 3.0;
    private static final double IDLE_PROBABILITY = 0.30;
    private static final double MIN_IDLE_SECONDS = 0.5;
    private static final double MAX_IDLE_SECONDS = 1.5;

    private static final Direction[] DIRECTIONS = Direction.values();

    private final Random random;

    private Direction direction;
    private boolean walking;
    private double remainingSeconds;

    // ------------------------------------------------------------------
    // Construction
    // ------------------------------------------------------------------

    RandomDirectionController(Random random, Direction initial) {
        if (random == null) {
            throw new IllegalArgumentException("A random source is required");
        }
        this.random = random;
        this.direction = initial;
        chooseNext();
    }

    // ------------------------------------------------------------------
    // DirectionController
    // ------------------------------------------------------------------

    // --- only the movement thread calls these, so no field is shared
    @Override
    public void update(double elapsedSeconds) {
        this.remainingSeconds -= elapsedSeconds;
        if (this.remainingSeconds <= 0) {
            chooseNext();
        }
    }

    @Override public Direction direction() { return this.direction; }
    @Override public boolean walking() { return this.walking; }

    // --- turns at once to any other direction and keeps walking
    @Override
    public void onBlocked() {
        int offset = 1 + this.random.nextInt(DIRECTIONS.length - 1);
        this.direction = DIRECTIONS[(this.direction.ordinal() + offset) % DIRECTIONS.length];
        this.walking = true;
        this.remainingSeconds = between(MIN_WALK_SECONDS, MAX_WALK_SECONDS);
    }

    // ------------------------------------------------------------------
    // Internals
    // ------------------------------------------------------------------

    private void chooseNext() {
        if (this.random.nextDouble() < IDLE_PROBABILITY) {
            this.walking = false;
            this.remainingSeconds = between(MIN_IDLE_SECONDS, MAX_IDLE_SECONDS);
        } else {
            this.direction = DIRECTIONS[this.random.nextInt(DIRECTIONS.length)];
            this.walking = true;
            this.remainingSeconds = between(MIN_WALK_SECONDS, MAX_WALK_SECONDS);
        }
    }

    private double between(double min, double max) {
        return min + this.random.nextDouble() * (max - min);
    }
}

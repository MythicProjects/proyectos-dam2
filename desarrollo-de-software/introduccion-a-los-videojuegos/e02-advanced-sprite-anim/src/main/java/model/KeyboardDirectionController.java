package model;

import contract.Direction;

final class KeyboardDirectionController implements DirectionController {
    private volatile Direction direction;
    private volatile boolean walking;

    // ------------------------------------------------------------------
    // Construction
    // ------------------------------------------------------------------

    KeyboardDirectionController(Direction initial) {
        this.direction = initial;
    }

    // ------------------------------------------------------------------
    // Input
    // ------------------------------------------------------------------

    // --- Swing thread calls these (keys, through movePlayer/stopPlayer)
    void move(Direction direction) {
        this.direction = direction;
        this.walking = true;
    }

    void stop() {
        this.walking = false;
    }

    // ------------------------------------------------------------------
    // DirectionController
    // ------------------------------------------------------------------

    @Override public void update(double elapsedSeconds) {}
    @Override public Direction direction() { return this.direction; }
    @Override public boolean walking() { return this.walking; }
    @Override public void onBlocked() {}
}

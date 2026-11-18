package model;

import contract.Direction;

interface DirectionController {

    // --- the movement thread calls these every tick, in this order
    void update(double elapsedSeconds);
    Direction direction();
    boolean walking();

    // --- the movement thread calls this on every tick the entity is blocked
    void onBlocked();
}

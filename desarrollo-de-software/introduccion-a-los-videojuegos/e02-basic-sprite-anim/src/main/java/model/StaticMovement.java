package model;

import contract.EntityType;

/** Never moves: it does not even get a movement thread. */
public final class StaticMovement implements MovementController {

    @Override
    public EntityType type() { return EntityType.STATIC; }

    @Override
    public void update(Entity entity, double seconds) {}
}

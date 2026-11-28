package model;

import contract.EntityType;

/** Decides how an entity moves. Called only from that entity's movement thread. */
public interface MovementController {
    EntityType type();

    void update(Entity entity, double seconds);
}

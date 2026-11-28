package model;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.CopyOnWriteArrayList;

import contract.Arrow;
import contract.EntityStateDTO;
import contract.EntityType;
import contract.IModel;

/** The entities of the world and their movement threads. Knows nothing about Swing or images. */
public class Model implements IModel {

    private static final long MOVE_STEP_MS = 10;

    private enum State { RUNNING, PAUSED, STOPPED }

    private final double worldWidth;
    private final double worldHeight;
    private final List<Entity> entities = new CopyOnWriteArrayList<>();
    private volatile State state = State.STOPPED;

    public Model(double worldWidth, double worldHeight) {
        if (worldWidth <= 0 || worldHeight <= 0) {
            throw new IllegalArgumentException("World size must be positive: " + worldWidth + " x " + worldHeight);
        }
        this.worldWidth = worldWidth;
        this.worldHeight = worldHeight;
    }

    /** Setup: only main calls it, before start(). The id is the entity's position in the list. */
    public int addEntity(String assetId, MovementController movement, int baseWidth, int baseHeight,
            double x, double y, double rotation, double scale) {
        Objects.requireNonNull(assetId, "assetId");
        Objects.requireNonNull(movement, "movement");
        if (baseWidth <= 0 || baseHeight <= 0 || scale <= 0) {
            throw new IllegalArgumentException(assetId + ": size and scale must be positive");
        }
        int id = this.entities.size();
        this.entities.add(new Entity(id, assetId, movement, baseWidth, baseHeight,
                this.worldWidth, this.worldHeight, x, y, rotation, scale));
        return id;
    }

    @Override
    public void start() {
        for (Entity entity : this.entities) {
            if (entity.type() != EntityType.STATIC) {
                Thread thread = new Thread(() -> move(entity), "Movement " + entity.id());
                thread.setDaemon(true);
                thread.start();
            }
        }
    }

    @Override
    public void play() {
        this.state = State.RUNNING;
    }

    @Override
    public void pause() {
        if (this.state == State.RUNNING) {
            this.state = State.PAUSED;
        }
    }

    @Override
    public void stop() {
        this.state = State.STOPPED;
        for (Entity entity : this.entities) {
            entity.reset();
        }
    }

    /**
     * Movement loop: the step depends on the time really elapsed, not on the number of turns.
     * The clock keeps running while paused, so resuming never jumps.
     */
    private void move(Entity entity) {
        long last = System.nanoTime();
        while (true) {
            try {
                Thread.sleep(MOVE_STEP_MS);
            } catch (InterruptedException e) {
                return;
            }
            long now = System.nanoTime();
            double seconds = (now - last) / 1e9;
            last = now;
            synchronized (entity) {             // stop() cannot reset it in the middle of a step
                if (this.state == State.RUNNING) {
                    entity.update(seconds);
                }
            }
        }
    }

    @Override
    public List<Integer> entityIds() {
        List<Integer> ids = new ArrayList<>();
        for (Entity entity : this.entities) {
            ids.add(entity.id());
        }
        return ids;
    }

    @Override public String assetId(int id) { return entity(id).assetId(); }
    @Override public EntityType entityType(int id) { return entity(id).type(); }
    @Override public EntityStateDTO state(int id) { return entity(id).state(); }

    @Override public void setPosition(int id, double x, double y) { entity(id).setPosition(x, y); }
    @Override public void setRotation(int id, double degrees) { entity(id).setRotation(degrees); }
    @Override public void setScale(int id, double scale) { entity(id).setScale(scale); }

    @Override
    public void setArrow(Arrow arrow, boolean pressed) {
        for (Entity entity : this.entities) {
            if (entity.movement() instanceof PlayerMovement player) {
                player.setArrow(arrow, pressed);
            }
        }
    }

    private Entity entity(int id) {
        if (id < 0 || id >= this.entities.size()) {
            throw new IllegalArgumentException("Unknown entity: " + id);
        }
        return this.entities.get(id);
    }
}

package model;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

import contract.Direction;
import contract.EntityStateDTO;
import contract.IModel;
import contract.IModelListener;

public class Model implements IModel {

    public static final int TILE_SIZE = 16;

    private static final double DEFAULT_PLAYER_SPEED = 48;   // px/s: 3 tiles

    private final List<Entity> entities = new CopyOnWriteArrayList<>();

    private int nextEntityId;
    private volatile Entity player;
    private volatile TileMap map;
    private volatile IModelListener listener;

    // ------------------------------------------------------------------
    // Construction
    // ------------------------------------------------------------------

    public Model() {}

    // ------------------------------------------------------------------
    // Configuration (not in the contract)
    // ------------------------------------------------------------------

    // --- only main calls these, before start()
    public void setTileMap(int[][] layout) {
        this.map = new TileMap(layout, TILE_SIZE);
    }

    public void setSolidTiles(int... tiles) {
        requireMap().setSolidTiles(tiles);
    }

    // --- returns the entity id the model assigned
    public int addPlayer(String assetId, double x, double y) {
        if (this.player != null) {
            throw new IllegalStateException("There is already a player");
        }
        Entity entity = createEntity(assetId, x, y, EntityState.IDLE, DEFAULT_PLAYER_SPEED, this::playerBlocked);
        this.player = entity;
        this.entities.add(0, entity);
        return entity.id();
    }

    // --- NPCs walk in place; bumping does nothing yet
    public int addNpc(String assetId, double x, double y) {
        Entity entity = createEntity(assetId, x, y, EntityState.WALK, 0, () -> {});
        this.entities.add(entity);
        return entity.id();
    }

    // ------------------------------------------------------------------
    // Lifecycle
    // ------------------------------------------------------------------

    @Override
    public void setListener(IModelListener listener) {
        this.listener = listener;
    }

    @Override
    public void start() {
        for (Entity entity : this.entities) {
            entity.start();
        }
    }

    // ------------------------------------------------------------------
    // Scene
    // ------------------------------------------------------------------

    @Override
    public int[][] tileLayout() {
        return requireMap().layout();
    }

    // ------------------------------------------------------------------
    // Entities
    // ------------------------------------------------------------------

    @Override
    public int entityCount() {
        return this.entities.size();
    }

    @Override public int x(int index) { return (int) this.entities.get(index).snapshot().x(); }
    @Override public int y(int index) { return (int) this.entities.get(index).snapshot().y(); }
    @Override public String name(int index) { return this.entities.get(index).assetId(); }

    @Override
    public int[] entityIds() {
        int[] ids = new int[this.entities.size()];
        for (int i = 0; i < ids.length; i++) {
            ids[i] = this.entities.get(i).id();
        }
        return ids;
    }

    @Override
    public String assetId(int entityId) {
        return requireEntity(entityId).assetId();
    }

    // --- render thread calls this once per frame
    @Override
    public List<EntityStateDTO> entityStates() {
        List<EntityStateDTO> states = new ArrayList<>(this.entities.size());
        for (Entity entity : this.entities) {
            states.add(entity.snapshot());
        }
        return states;
    }

    // ------------------------------------------------------------------
    // Player
    // ------------------------------------------------------------------

    @Override public int playerEntityId() { return requirePlayer().id(); }

    // --- Swing thread calls these (keys and sliders)
    @Override public int playerMoveSpeed() { return (int) requirePlayer().speed(); }
    @Override public void setPlayerMoveSpeed(int speed) { requirePlayer().setSpeed(speed); }

    @Override public void movePlayer(Direction direction) { requirePlayer().walk(direction); }
    @Override public void stopPlayer() { requirePlayer().stop(); }

    // ------------------------------------------------------------------
    // Internals
    // ------------------------------------------------------------------

    private Entity createEntity(String assetId, double x, double y, EntityState state,
                                double speed, Runnable onBlocked) {
        return new Entity(this.nextEntityId++, assetId, x, y, Direction.DOWN, state,
                this::isFree, speed, onBlocked);
    }

    private TileMap requireMap() {
        TileMap current = this.map;
        if (current == null) {
            throw new IllegalStateException("No tile map: call setTileMap() in main");
        }
        return current;
    }

    private Entity requireEntity(int entityId) {
        for (Entity entity : this.entities) {
            if (entity.id() == entityId) {
                return entity;
            }
        }
        throw new IllegalArgumentException("Unknown entity id: " + entityId);
    }

    private Entity requirePlayer() {
        Entity current = this.player;
        if (current == null) {
            throw new IllegalStateException("No player: call addPlayer() in main");
        }
        return current;
    }

    // --- movement threads call this; reads the map at call time
    private boolean isFree(double x, double y, int width, int height) {
        TileMap current = this.map;
        return current == null || current.isFree(x, y, width, height);
    }

    // --- player thread calls this, once per bump
    private void playerBlocked() {
        IModelListener current = this.listener;
        if (current != null) {
            current.onPlayerBlocked();
        }
    }
}

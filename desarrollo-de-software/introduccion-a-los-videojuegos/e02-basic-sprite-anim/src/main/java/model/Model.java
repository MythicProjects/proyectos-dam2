package model;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

import contract.IModel;

/** The entities of the world. Knows nothing about Swing or images. */
public class Model implements IModel {

    private final List<Entity> entities = new CopyOnWriteArrayList<>();

    /** Setup: only main calls it, before start(). The id is the entity's position in the list. */
    public int addEntity(String assetId, int x, int y, int scale) {
        int id = this.entities.size();
        this.entities.add(new Entity(id, assetId, x, y, scale));
        return id;
    }

    @Override
    public void start() {}

    @Override
    public List<Integer> entityIds() {
        List<Integer> ids = new ArrayList<>();
        for (Entity entity : this.entities) {
            ids.add(entity.id());
        }
        return ids;
    }

    @Override public String assetId(int id) { return entity(id).assetId(); }
    @Override public int x(int id) { return entity(id).x(); }
    @Override public int y(int id) { return entity(id).y(); }
    @Override public int scale(int id) { return entity(id).scale(); }

    @Override public void setScale(int id, int scale) { entity(id).setScale(scale); }

    private Entity entity(int id) {
        if (id < 0 || id >= this.entities.size()) {
            throw new IllegalArgumentException("Unknown entity: " + id);
        }
        return this.entities.get(id);
    }
}

package contract;

import java.util.List;

/** What the presenter can ask the model. */
public interface IModel {
    void start();                       // starts one movement thread per moving entity

    List<Integer> entityIds();
    String assetId(int entityId);
    EntityType entityType(int entityId);
    EntityStateDTO state(int entityId);

    void setPosition(int entityId, double x, double y);
    void setRotation(int entityId, double degrees);
    void setScale(int entityId, double scale);
    void setArrow(Arrow arrow, boolean pressed);
}

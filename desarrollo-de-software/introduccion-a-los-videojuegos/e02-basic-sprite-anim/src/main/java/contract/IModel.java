package contract;

import java.util.List;

/** What the presenter can ask the model. */
public interface IModel {
    void start();

    List<Integer> entityIds();
    String assetId(int entityId);
    int x(int entityId);
    int y(int entityId);
    int scale(int entityId);

    void setScale(int entityId, int scale);
}

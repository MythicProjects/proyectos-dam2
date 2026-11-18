package contract;

import java.util.List;

public interface IModel {

    // ------------------------------------------------------------------
    // Lifecycle
    // ------------------------------------------------------------------

    void setListener(IModelListener listener);
    void start();

    // ------------------------------------------------------------------
    // Scene
    // ------------------------------------------------------------------

    int[][] tileLayout();

    // ------------------------------------------------------------------
    // Entities (read-only, by index)
    // ------------------------------------------------------------------

    int entityCount();
    int x(int index);
    int y(int index);
    String name(int index);

    int[] entityIds();
    String assetId(int entityId);
    List<EntityStateDTO> entityStates();

    // ------------------------------------------------------------------
    // Player
    // ------------------------------------------------------------------

    int playerEntityId();
    int playerMoveSpeed();
    void setPlayerMoveSpeed(int pixelsPerSecond);
    void movePlayer(Direction direction);
    void stopPlayer();
}

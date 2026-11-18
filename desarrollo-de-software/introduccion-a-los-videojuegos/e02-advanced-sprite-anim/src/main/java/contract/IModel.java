package contract;

import java.util.List;

public interface IModel {

    // ------------------------------------------------------------------
    // Lifecycle
    // ------------------------------------------------------------------

    void setListener(IModelListener listener);
    void start();

    // ------------------------------------------------------------------
    // Scene (read once, at start-up)
    // ------------------------------------------------------------------

    int[][] tileLayout();

    // ------------------------------------------------------------------
    // Entities: entityId is assigned by the model; assetId is only stored
    // ------------------------------------------------------------------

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

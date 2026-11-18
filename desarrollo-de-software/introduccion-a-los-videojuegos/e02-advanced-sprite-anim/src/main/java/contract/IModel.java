package contract;

import java.awt.image.BufferedImage;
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

    BufferedImage background();
    int[][] tileLayout();

    // ------------------------------------------------------------------
    // Entities (read-only, by index)
    // ------------------------------------------------------------------

    int entityCount();
    BufferedImage frame(int index);
    int x(int index);
    int y(int index);
    String name(int index);
    int fps(int index);

    int[] entityIds();
    String assetId(int entityId);
    List<EntityStateDTO> entityStates();

    // ------------------------------------------------------------------
    // Player
    // ------------------------------------------------------------------

    int playerEntityId();
    int playerFps();
    void setPlayerFps(int fps);
    int playerMoveSpeed();
    void setPlayerMoveSpeed(int pixelsPerSecond);
    void movePlayer(Direction direction);
    void stopPlayer();
}

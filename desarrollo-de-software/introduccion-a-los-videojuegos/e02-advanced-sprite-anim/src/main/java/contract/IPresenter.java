package contract;

import java.util.List;

public interface IPresenter {

    // ------------------------------------------------------------------
    // Lifecycle
    // ------------------------------------------------------------------

    void start();

    // ------------------------------------------------------------------
    // Drawing
    // ------------------------------------------------------------------

    int entityCount();
    List<EntityStateDTO> entityStates();
    int playerEntityId();

    // ------------------------------------------------------------------
    // Speed limits
    // ------------------------------------------------------------------

    int minFps();
    int maxFps();
    int minMoveSpeed();
    int maxMoveSpeed();

    // ------------------------------------------------------------------
    // Speeds
    // ------------------------------------------------------------------

    void setRenderSpeed(int fps);
    int playerMoveSpeed();
    void setPlayerMoveSpeed(int pixelsPerSecond);

    // ------------------------------------------------------------------
    // Player input
    // ------------------------------------------------------------------

    void movePlayer(Direction direction);
    void stopPlayer();
}

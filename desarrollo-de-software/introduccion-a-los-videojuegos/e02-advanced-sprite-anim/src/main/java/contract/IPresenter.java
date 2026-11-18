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

    List<EntityStateDTO> entityStates();
    int playerEntityId();

    // ------------------------------------------------------------------
    // Limits
    // ------------------------------------------------------------------

    int minFps();
    int maxFps();
    int minMoveSpeed();
    int maxMoveSpeed();

    // ------------------------------------------------------------------
    // Player
    // ------------------------------------------------------------------

    int playerMoveSpeed();
    void setPlayerMoveSpeed(int pixelsPerSecond);
    void movePlayer(Direction direction);
    void stopPlayer();
}

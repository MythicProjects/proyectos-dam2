package contract;

public interface IView {

    // ------------------------------------------------------------------
    // Lifecycle
    // ------------------------------------------------------------------

    void setPresenter(IPresenter presenter);
    void start();

    // ------------------------------------------------------------------
    // Scene (registered once, before start)
    // ------------------------------------------------------------------

    void addRenderable(int entityId, String assetId);
    void setTileLayout(int[][] layout);

    // ------------------------------------------------------------------
    // Render speed
    // ------------------------------------------------------------------

    int renderFps();
    void setRenderFps(int fps);

    // ------------------------------------------------------------------
    // Sound
    // ------------------------------------------------------------------

    void playBumpSound();
}

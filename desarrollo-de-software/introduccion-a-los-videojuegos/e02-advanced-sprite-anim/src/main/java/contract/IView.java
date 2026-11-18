package contract;

public interface IView {

    // ------------------------------------------------------------------
    // Lifecycle
    // ------------------------------------------------------------------

    void setPresenter(IPresenter presenter);
    void start();

    // ------------------------------------------------------------------
    // Scene (registered once, before start): assetId says what is drawn
    // ------------------------------------------------------------------

    void addRenderable(int entityId, String assetId);
    void setTileLayout(int[][] layout);

    // ------------------------------------------------------------------
    // Sound
    // ------------------------------------------------------------------

    void playBumpSound();
}

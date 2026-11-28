package contract;

/** What the presenter can ask the view. */
public interface IView {
    void setPresenter(IPresenter presenter);
    void addRenderable(int entityId, String assetId);
    void start();                       // shows the window, starts the render and animation threads
    void playAnimations();
    void pauseAnimations();
    void stopAnimations();              // pauses and goes back to the first frame
}

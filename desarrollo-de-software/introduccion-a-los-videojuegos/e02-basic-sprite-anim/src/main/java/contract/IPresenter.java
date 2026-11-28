package contract;

/** What the view (and main) can ask the presenter. */
public interface IPresenter {
    void start();

    AnimationView animationView(int entityId);

    void setScale(int entityId, double scale);
    void setArrow(Arrow arrow, boolean pressed);
}

package contract;

/** What the view (and main) can ask the presenter. */
public interface IPresenter {
    void start();
    void play();
    void pause();
    void stop();

    EntityType entityType(int entityId);
    EntityStateDTO state(int entityId);

    void setPosition(int entityId, double x, double y);
    void setRotation(int entityId, double degrees);
    void setScale(int entityId, double scale);
    void setArrow(Arrow arrow, boolean pressed);
}

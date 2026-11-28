package presenter;

import contract.Arrow;
import contract.EntityStateDTO;
import contract.EntityType;
import contract.IModel;
import contract.IPresenter;
import contract.IView;

/** The only piece that talks to both: passes data to the view and orders to the model. */
public final class Presenter implements IPresenter {

    private static final double MIN_SCALE = 0.5;
    private static final double MAX_SCALE = 10;

    private final IModel model;
    private final IView view;

    /** Connects both sides and registers every entity's asset in the view, once. */
    public Presenter(IModel model, IView view) {
        this.model = model;
        this.view = view;
        view.setPresenter(this);
        for (int entityId : model.entityIds()) {
            view.addRenderable(entityId, model.assetId(entityId));
        }
    }

    @Override
    public void start() {
        this.model.start();
        this.view.start();
        play();
    }

    @Override
    public void play() {
        this.model.play();
        this.view.playAnimations();
    }

    @Override
    public void pause() {
        this.model.pause();
        this.view.pauseAnimations();
    }

    @Override
    public void stop() {
        this.model.stop();
        this.view.stopAnimations();
    }

    @Override public EntityType entityType(int entityId) { return this.model.entityType(entityId); }
    @Override public EntityStateDTO state(int entityId) { return this.model.state(entityId); }

    @Override
    public void setPosition(int entityId, double x, double y) {
        if (Double.isFinite(x) && Double.isFinite(y)) {
            this.model.setPosition(entityId, x, y);     // the model keeps it inside the world
        }
    }

    @Override
    public void setRotation(int entityId, double degrees) {
        if (Double.isFinite(degrees)) {
            double normalized = degrees % 360;
            this.model.setRotation(entityId, normalized < 0 ? normalized + 360 : normalized);
        }
    }

    @Override
    public void setScale(int entityId, double scale) {
        if (Double.isFinite(scale)) {
            this.model.setScale(entityId, Math.clamp(scale, MIN_SCALE, MAX_SCALE));
        }
    }

    @Override
    public void setArrow(Arrow arrow, boolean pressed) {
        this.model.setArrow(arrow, pressed);
    }
}

package presenter;

import contract.AnimationView;
import contract.Arrow;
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
    }

    @Override
    public AnimationView animationView(int entityId) {
        return new AnimationView(entityId, this.model.x(entityId), this.model.y(entityId),
                this.model.rotation(entityId), this.model.scale(entityId));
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

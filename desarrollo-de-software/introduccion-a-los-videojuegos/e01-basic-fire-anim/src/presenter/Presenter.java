package presenter;

import java.awt.image.BufferedImage;
import model.IModel;
import view.IView;

public class Presenter implements IPresenter {

    private final IModel model;
    private final IView view;

    public Presenter(IModel model, IView view){
        this.model = model;
        this.view = view;
    }

    @Override 
    public void start(){
        view.setPresenter(this);
        // El data panel arranca con los valores que tiene el modelo
        view.showValues(model.getWidth(), model.getHeight(),
            model.getSparksPercentage(),
            model.getCoolPointsPercentage(),
            model.getRandomizer());
        model.play();
        view.start();
    }

    @Override 
    public BufferedImage getImage() { return model.getImage(); }

    // Control panel -> el presenter solo pasa la orden al modelo
    @Override public void play() { model.play(); }
    @Override public void pause() { model.pause(); }
    @Override public void stop() { model.stop(); }

    // Data panel
    @Override public void setResolution(int width, int height) { model.setResolution(width, height); }
    @Override public void setSparksPercentage(int p) { model.setSparksPercentage(p); }
    @Override public void setCoolPointsPercentage(int p) { model.setCoolPointsPercentage(p); }
    @Override public void setRandomizer(int r) { model.setRandomizer(r); }
}

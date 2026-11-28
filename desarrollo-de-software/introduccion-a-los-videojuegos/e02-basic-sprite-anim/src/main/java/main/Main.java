package main;

import java.util.List;

import main.Scene.EntitySpec;
import model.Model;
import presenter.Presenter;
import view.View;

public class Main {
    public static void main(String[] args) {
        // 1. View (loads the assets once) and model, both as big as the world
        View view = new View(Scene.CATALOG, Scene.WIDTH, Scene.HEIGHT);
        Model model = new Model(Scene.WIDTH, Scene.HEIGHT);

        // 2. Entities: the model needs the frame size that only the view knows
        List<EntitySpec> entities = Scene.entities();
        int[] ids = new int[entities.size()];
        for (int i = 0; i < ids.length; i++) {
            EntitySpec entity = entities.get(i);
            ids[i] = model.addEntity(entity.assetId(), entity.movement(),
                    view.frameWidth(entity.assetId()), view.frameHeight(entity.assetId()),
                    entity.x(), entity.y(), entity.rotation(), entity.scale());
        }

        // 3. Presenter (registers the entities in the view), animation speeds, start
        Presenter presenter = new Presenter(model, view);
        for (int i = 0; i < ids.length; i++) {
            view.setAnimationFps(ids[i], entities.get(i).animationFps());
        }
        presenter.start();
    }
}

package main;

import java.util.List;

import model.Model;
import presenter.Presenter;
import view.SpriteAsset;
import view.View;

public class Main {
    public static void main(String[] args) {
        // 1. View: load the 4 sheets once into its pool
        List<SpriteAsset> catalog = List.of(
                new SpriteAsset("gold", "/sprites/gold.png", 2, 2, 4),
                new SpriteAsset("npc1", "/sprites/npc1.png", 2, 2, 4),
                new SpriteAsset("npc5", "/sprites/npc5.png", 4, 1, 4),
                new SpriteAsset("npc6", "/sprites/npc6.png", 3, 2, 4));   // last row incomplete
        View view = new View(catalog, 820, 460);

        // 2. Model: ten entities in a 5 x 2 grid, all sharing those 4 assets
        Model model = new Model();
        String[] assets = { "gold", "npc1", "npc5", "npc6" };
        int[] ids = new int[10];
        for (int i = 0; i < ids.length; i++) {
            ids[i] = model.addEntity(assets[i % 4], 30 + (i % 5) * 160, 40 + (i / 5) * 210, 4);
        }

        // 3. Presenter (registers the entities in the view), animation speeds, start
        Presenter presenter = new Presenter(model, view);
        for (int i = 0; i < ids.length; i++) {
            view.setAnimationFps(ids[i], 4 + i);
        }
        presenter.start();
    }
}

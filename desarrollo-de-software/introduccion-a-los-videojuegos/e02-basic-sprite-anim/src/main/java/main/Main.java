package main;

import java.util.List;

import model.Model;
import model.MovementController;
import model.PlayerMovement;
import model.RandomMovement;
import model.StaticMovement;
import presenter.Presenter;
import view.SpriteAsset;
import view.View;

public class Main {
    public static void main(String[] args) {
        int width = 820;
        int height = 460;

        // 1. View: load the 4 sheets once into its pool
        List<SpriteAsset> catalog = List.of(
                new SpriteAsset("gold", "/sprites/gold.png", 2, 2, 4),
                new SpriteAsset("npc1", "/sprites/npc1.png", 2, 2, 4),
                new SpriteAsset("npc5", "/sprites/npc5.png", 4, 1, 4),
                new SpriteAsset("npc6", "/sprites/npc6.png", 3, 2, 4));   // last row incomplete
        View view = new View(catalog, width, height);

        // 2. Model: 1 player, 5 random walkers and 4 static coins
        Model model = new Model(width, height);
        String[] assets = { "npc1", "npc5", "npc6", "npc5", "npc6", "npc1", "gold", "gold", "gold", "gold" };
        int[] ids = new int[assets.length];
        for (int i = 0; i < ids.length; i++) {
            MovementController movement = i == 0 ? new PlayerMovement(160)
                    : i <= 5 ? new RandomMovement(40 + 20 * i)
                    : new StaticMovement();
            ids[i] = model.addEntity(assets[i], movement, view.frameWidth(assets[i]), view.frameHeight(assets[i]),
                    80 + (i % 5) * 160, 120 + (i / 5) * 220, 0, 4);
        }

        // 3. Presenter (registers the entities in the view), animation speeds, start
        Presenter presenter = new Presenter(model, view);
        for (int i = 0; i < ids.length; i++) {
            view.setAnimationFps(ids[i], 4 + i);
        }
        presenter.start();
    }
}

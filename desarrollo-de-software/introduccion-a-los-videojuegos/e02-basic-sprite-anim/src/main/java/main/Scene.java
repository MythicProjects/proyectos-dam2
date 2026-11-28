package main;

import java.util.List;

import model.MovementController;
import model.PlayerMovement;
import model.RandomMovement;
import model.StaticMovement;
import view.SpriteAsset;

/** What the scene contains: the assets, the world size and the ten entities. */
final class Scene {

    static final int WIDTH = 820;
    static final int HEIGHT = 460;

    static final List<SpriteAsset> CATALOG = List.of(
            new SpriteAsset("gold", "/sprites/gold.png", 2, 2, 4),
            new SpriteAsset("npc1", "/sprites/npc1.png", 2, 2, 4),
            new SpriteAsset("npc5", "/sprites/npc5.png", 4, 1, 4),
            new SpriteAsset("npc6", "/sprites/npc6.png", 3, 2, 4));     // last row incomplete

    /** How one entity starts: what it draws, how it moves, where it is and how fast it animates. */
    record EntitySpec(String assetId, MovementController movement, double x, double y,
            double rotation, double scale, int animationFps) {}

    private Scene() {}

    /** New controllers on every call: each one keeps its own state. Speeds are in pixels per second. */
    static List<EntitySpec> entities() {
        return List.of(
                new EntitySpec("npc1", new PlayerMovement(160), 410, 230, 0, 4, 8),
                new EntitySpec("npc5", new RandomMovement(60), 120, 100, 0, 4, 6),
                new EntitySpec("npc6", new RandomMovement(80), 700, 100, 0, 3, 8),
                new EntitySpec("npc5", new RandomMovement(100), 120, 360, 10, 3, 10),
                new EntitySpec("npc6", new RandomMovement(70), 700, 360, -10, 4, 7),
                new EntitySpec("npc1", new RandomMovement(90), 300, 380, 0, 3, 9),
                new EntitySpec("gold", new StaticMovement(), 60, 50, 0, 3, 5),
                new EntitySpec("gold", new StaticMovement(), 760, 50, 15, 3, 6),
                new EntitySpec("gold", new StaticMovement(), 60, 410, 30, 4, 7),
                new EntitySpec("gold", new StaticMovement(), 760, 410, 45, 4, 8));
    }
}

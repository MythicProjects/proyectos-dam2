package view;

import java.awt.BorderLayout;
import java.awt.image.BufferedImage;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

import javax.swing.JFrame;
import javax.swing.SwingUtilities;

import contract.EntityStateDTO;
import contract.IPresenter;
import contract.IView;

public class View implements IView, Runnable {

    private static final String TITLE = "Sprite Renderer";
    private static final int DEFAULT_RENDER_FPS = 72;   // divides a 144 Hz refresh exactly
    private static final int DEFAULT_SCALE = 3;
    private static final int DEFAULT_ANIMATION_FPS = 8;

    private static final List<String> ASSET_IDS =
            List.of("gold", "npc1", "npc2", "npc3", "npc4", "npc5", "npc6");
    private static final String TILESET_RESOURCE = "/tiles/tileset.png";
    private static final int TILESET_COLUMNS = 8;
    private static final int TILESET_ROWS = 6;

    private final SpritePool pool = new SpritePool();
    private final BufferedImage[] tiles;
    private final AudioPlayer audio;

    private final Map<Integer, Integer> animationFps = new ConcurrentHashMap<>();
    private final Map<Integer, EntityRenderable> renderables = new ConcurrentHashMap<>();
    private final List<EntityRenderable> drawOrder = new CopyOnWriteArrayList<>();

    private volatile IPresenter presenter;
    private volatile BufferedImage background;
    private volatile Viewer viewer;
    private volatile boolean started;
    private volatile int renderFps = DEFAULT_RENDER_FPS;

    // ------------------------------------------------------------------
    // Construction
    // ------------------------------------------------------------------

    // --- loads every sprite animation and the tileset once; Swing is built later, on its own thread
    public View(String... assetIds) {
        if (assetIds.length == 0) {
            throw new IllegalArgumentException("View needs at least one asset id");
        }
        for (String assetId : assetIds) {
            this.pool.loadAsset(assetId);
        }
        this.tiles = new SpriteSheet(TILESET_RESOURCE, TILESET_COLUMNS, TILESET_ROWS,
                TILESET_COLUMNS * TILESET_ROWS).frames();
        this.audio = new AudioPlayer();
    }

    // ------------------------------------------------------------------
    // Configuration (not in the contract)
    // ------------------------------------------------------------------

    // --- main calls this before start(); entities without a value use the default
    public void setAnimationFps(int entityId, int fps) {
        if (fps < 0) {
            throw new IllegalArgumentException("fps cannot be negative: " + fps);
        }
        EntityRenderable renderable = this.renderables.get(entityId);
        if (renderable != null) {
            renderable.setFps(fps);
        } else {
            this.animationFps.put(entityId, fps);
        }
    }

    // ------------------------------------------------------------------
    // Lifecycle
    // ------------------------------------------------------------------

    @Override
    public void setPresenter(IPresenter presenter) {
        this.presenter = presenter;
    }

    // --- builds the window on the Swing thread, then starts the render thread
    @Override
    public void start() {
        IPresenter current = this.presenter;
        if (current == null) {
            throw new IllegalStateException("start() called before setPresenter()");
        }
        BufferedImage scene = this.background;
        if (scene == null) {
            throw new IllegalStateException("start() called before setTileLayout()");
        }
        this.started = true;

        for (EntityRenderable renderable : this.drawOrder) {
            renderable.start();
        }
        this.audio.startMusic();

        SwingUtilities.invokeLater(() -> {
            Viewer panel = new Viewer(DEFAULT_SCALE, scene, this.drawOrder);
            KeyHandler keys = new KeyHandler(current);
            panel.setFocusable(true);
            panel.addKeyListener(keys);
            panel.addFocusListener(keys);

            JFrame frame = new JFrame(TITLE);
            frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            frame.setLayout(new BorderLayout());
            frame.add(panel, BorderLayout.CENTER);
            frame.add(buildControls(current), BorderLayout.EAST);
            frame.pack();
            frame.setLocationRelativeTo(null);
            frame.setVisible(true);
            panel.requestFocusInWindow();

            this.viewer = panel;
            Thread thread = new Thread(this, "Render");
            thread.setDaemon(true);
            thread.start();
        });
    }

    // ------------------------------------------------------------------
    // Scene
    // ------------------------------------------------------------------

    // --- presenter calls this once per entity, before start()
    @Override
    public void addRenderable(int entityId, String assetId) {
        if (this.started) {
            throw new IllegalStateException("Renderables are registered before start()");
        }
        if (this.renderables.containsKey(entityId)) {
            throw new IllegalArgumentException("Entity " + entityId + " is already registered");
        }
        int fps = this.animationFps.getOrDefault(entityId, DEFAULT_ANIMATION_FPS);
        EntityRenderable renderable = new EntityRenderable(entityId, assetId, this.pool, fps, DEFAULT_SCALE);
        this.renderables.put(entityId, renderable);
        this.drawOrder.add(renderable);
    }

    // --- presenter calls this once, before start(): the background is composed here
    @Override
    public void setTileLayout(int[][] layout) {
        if (this.started) {
            throw new IllegalStateException("The tile layout is set before start()");
        }
        this.background = TileBackground.compose(this.tiles, layout);
    }

    // ------------------------------------------------------------------
    // Render loop
    // ------------------------------------------------------------------

    // --- render thread runs this loop: ask the presenter, update the renderables, repaint, wait
    // --- frames are scheduled on a fixed clock so a late frame does not delay the next ones
    @Override
    public void run() {
        IPresenter current = this.presenter;
        Viewer panel = this.viewer;
        long nextFrame = System.nanoTime();
        while (!Thread.currentThread().isInterrupted()) {
            for (EntityStateDTO state : current.entityStates()) {
                EntityRenderable renderable = this.renderables.get(state.entityId());
                if (renderable == null) {
                    throw new IllegalStateException("Entity " + state.entityId() + " has no renderable");
                }
                renderable.update(state);
            }
            panel.repaint();

            nextFrame += 1_000_000_000L / this.renderFps;
            long waitNanos = nextFrame - System.nanoTime();
            if (waitNanos > 0) {
                try {
                    Thread.sleep(waitNanos / 1_000_000, (int) (waitNanos % 1_000_000));
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    return;
                }
            } else {
                nextFrame = System.nanoTime();
            }
        }
    }

    public int renderFps() {
        return this.renderFps;
    }

    // --- main and the Swing thread (slider) call this
    public void setRenderFps(int fps) {
        if (fps <= 0) {
            throw new IllegalArgumentException("Render fps must be positive: " + fps);
        }
        this.renderFps = fps;
    }

    // ------------------------------------------------------------------
    // Sound
    // ------------------------------------------------------------------

    // --- player thread calls this
    @Override
    public void playBumpSound() {
        this.audio.playBump();
    }

    // ------------------------------------------------------------------
    // Internals
    // ------------------------------------------------------------------

    // --- Swing thread calls this; fps sliders act on the view, the walk slider goes to the model
    private ControlPanel buildControls(IPresenter current) {
        ControlPanel controls = new ControlPanel();
        int min = current.minFps();
        int max = current.maxFps();

        controls.addSlider("Render", min, max, this.renderFps, "fps", this::setRenderFps);

        EntityRenderable player = requireRenderable(current.playerEntityId());
        controls.addSlider("Player anim", min, max, player.fps(), "fps", player::setFps);

        controls.addSlider("Player walk", current.minMoveSpeed(), current.maxMoveSpeed(),
                current.playerMoveSpeed(), "px/s",
                speed -> current.setPlayerMoveSpeed(speed));
        return controls;
    }

    private EntityRenderable requireRenderable(int entityId) {
        EntityRenderable renderable = this.renderables.get(entityId);
        if (renderable == null) {
            throw new IllegalStateException("Entity " + entityId + " has no renderable");
        }
        return renderable;
    }
}

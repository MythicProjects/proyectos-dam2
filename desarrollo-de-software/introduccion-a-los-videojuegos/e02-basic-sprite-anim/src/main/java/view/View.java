package view;

import java.awt.BorderLayout;
import java.awt.event.FocusAdapter;
import java.awt.event.FocusEvent;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

import javax.swing.JFrame;
import javax.swing.SwingUtilities;

import contract.IPresenter;
import contract.IView;

/** The sprite pool, one renderable per entity, the window and the render thread. */
public class View implements IView {

    static final int MIN_RENDER_FPS = 1;
    static final int MAX_RENDER_FPS = 120;
    private static final int DEFAULT_ANIMATION_FPS = 8;

    private final SpritePool pool;
    private final int width;
    private final int height;
    private final List<EntityRenderable> renderables = new CopyOnWriteArrayList<>();
    private volatile IPresenter presenter;
    private volatile int renderFps = 60;

    public View(List<SpriteAsset> catalog, int width, int height) {
        this.pool = new SpritePool(catalog);
        this.width = width;
        this.height = height;
    }

    public int frameWidth(String assetId) { return this.pool.frames(assetId)[0].getWidth(); }
    public int frameHeight(String assetId) { return this.pool.frames(assetId)[0].getHeight(); }

    public void setAnimationFps(int entityId, int fps) {
        renderable(entityId).setAnimationFps(fps);
    }

    @Override
    public void setPresenter(IPresenter presenter) {
        this.presenter = presenter;
    }

    @Override
    public void addRenderable(int entityId, String assetId) {
        for (EntityRenderable renderable : this.renderables) {
            if (renderable.entityId() == entityId) {
                throw new IllegalArgumentException("Entity already registered: " + entityId);
            }
        }
        this.renderables.add(new EntityRenderable(entityId, assetId, this.pool.frames(assetId), DEFAULT_ANIMATION_FPS));
    }

    @Override
    public void start() {
        for (EntityRenderable renderable : this.renderables) {
            renderable.start();
        }
        SwingUtilities.invokeLater(this::buildWindow);  // Swing components are built on Swing's thread
    }

    @Override
    public void playAnimations() {
        for (EntityRenderable renderable : this.renderables) {
            renderable.play();
        }
    }

    @Override
    public void pauseAnimations() {
        for (EntityRenderable renderable : this.renderables) {
            renderable.pause();
        }
    }

    @Override
    public void stopAnimations() {
        for (EntityRenderable renderable : this.renderables) {
            renderable.stop();
        }
    }

    private void buildWindow() {
        Canvas canvas = new Canvas(this.renderables, this.width, this.height);
        Keyboard keyboard = new Keyboard(this.presenter);
        canvas.addKeyListener(keyboard);
        canvas.addFocusListener(new FocusAdapter() {
            @Override
            public void focusLost(FocusEvent e) {
                keyboard.releaseAll();
            }
        });
        EntityTableModel tableModel = new EntityTableModel(this.renderables, this.presenter);
        ControlPanel controls = new ControlPanel(this.presenter, tableModel, canvas, this.renderFps,
                fps -> this.renderFps = Math.clamp(fps, MIN_RENDER_FPS, MAX_RENDER_FPS));

        JFrame frame = new JFrame("Sprite Animation");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.add(canvas, BorderLayout.CENTER);
        frame.add(controls, BorderLayout.SOUTH);
        frame.setResizable(false);              // the canvas must stay as big as the world
        frame.pack();
        frame.setLocationRelativeTo(null);
        frame.setVisible(true);
        canvas.requestFocusInWindow();

        Thread render = new Thread(() -> render(canvas), "Render");
        render.setDaemon(true);
        render.start();
    }

    /** Render loop on a fixed clock: ask the state of every entity, repaint, wait until the next frame. */
    private void render(Canvas canvas) {
        long nextFrame = System.nanoTime();
        while (true) {
            for (int i = 0; i < this.renderables.size(); i++) {
                EntityRenderable renderable = this.renderables.get(i);
                renderable.setState(this.presenter.state(renderable.entityId()));
            }
            canvas.repaint();

            nextFrame += 1_000_000_000L / this.renderFps;
            long wait = nextFrame - System.nanoTime();
            if (wait <= 0) {
                nextFrame = System.nanoTime();  // late: resynchronize instead of rushing
                continue;
            }
            try {
                Thread.sleep(wait / 1_000_000, (int) (wait % 1_000_000));
            } catch (InterruptedException e) {
                return;
            }
        }
    }

    private EntityRenderable renderable(int entityId) {
        for (EntityRenderable renderable : this.renderables) {
            if (renderable.entityId() == entityId) {
                return renderable;
            }
        }
        throw new IllegalArgumentException("Unknown entity: " + entityId);
    }
}

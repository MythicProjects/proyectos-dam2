package view;

import java.awt.image.BufferedImage;
import java.util.EnumMap;
import java.util.Map;

import contract.Direction;
import contract.EntityStateDTO;

final class EntityRenderable implements Runnable {
    private static final long TICK_MS = 5;

    private final int entityId;
    private final String assetId;
    private final Map<Direction, SpriteAnimation> idle = new EnumMap<>(Direction.class);
    private final Map<Direction, SpriteAnimation> walk = new EnumMap<>(Direction.class);
    private final int scale;

    private volatile EntityStateDTO state;
    private volatile SpriteAnimation playing;
    private volatile int fps;

    // ------------------------------------------------------------------
    // Construction
    // ------------------------------------------------------------------

    // --- the animations share the pool's frames; only the current frame is per entity
    EntityRenderable(int entityId, String assetId, SpritePool pool, int fps, int scale) {
        if (fps < 0) {
            throw new IllegalArgumentException("fps cannot be negative: " + fps);
        }
        if (scale <= 0) {
            throw new IllegalArgumentException("Scale must be positive: " + scale);
        }
        pool.requireAsset(assetId);
        this.entityId = entityId;
        this.assetId = assetId;
        this.fps = fps;
        this.scale = scale;
        for (Direction direction : Direction.values()) {
            this.idle.put(direction, new SpriteAnimation(pool.get(assetId, SpritePool.IDLE, direction), 0));
            this.walk.put(direction, new SpriteAnimation(pool.get(assetId, SpritePool.WALK, direction), fps));
        }
        this.playing = this.idle.get(Direction.DOWN);
    }

    // ------------------------------------------------------------------
    // Lifecycle
    // ------------------------------------------------------------------

    void start() {
        Thread thread = new Thread(this, "Animation " + this.entityId + " " + this.assetId);
        thread.setDaemon(true);
        thread.start();
    }

    // --- animation thread runs this loop: picks the animation from the last state and advances it
    @Override
    public void run() {
        long previous = System.nanoTime();

        while (!Thread.currentThread().isInterrupted()) {
            long now = System.nanoTime();
            double elapsedSeconds = (now - previous) / 1_000_000_000.0;
            previous = now;

            EntityStateDTO current = this.state;
            if (current != null) {
                SpriteAnimation next = select(current);
                if (next != this.playing) {
                    next.reset();
                    this.playing = next;
                }
                next.advance(elapsedSeconds);
            }

            try {
                Thread.sleep(TICK_MS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return;
            }
        }
    }

    // ------------------------------------------------------------------
    // State from the model
    // ------------------------------------------------------------------

    // --- render thread calls this once per frame
    void update(EntityStateDTO state) {
        if (state.entityId() != this.entityId) {
            throw new IllegalArgumentException(
                    "State of entity " + state.entityId() + " sent to renderable " + this.entityId);
        }
        this.state = state;
    }

    // ------------------------------------------------------------------
    // Queries
    // ------------------------------------------------------------------

    // --- Swing thread calls these while painting; state is null until the first frame
    EntityStateDTO state() { return this.state; }
    BufferedImage currentFrame() { return this.playing.currentFrame(); }
    int entityId() { return this.entityId; }
    String assetId() { return this.assetId; }
    int fps() { return this.fps; }
    int scale() { return this.scale; }

    // ------------------------------------------------------------------
    // Commands
    // ------------------------------------------------------------------

    // --- Swing thread calls this (slider); idle animations have a single frame
    void setFps(int fps) {
        if (fps < 0) {
            throw new IllegalArgumentException("fps cannot be negative: " + fps);
        }
        for (SpriteAnimation animation : this.walk.values()) {
            animation.setFps(fps);
        }
        this.fps = fps;
    }

    // ------------------------------------------------------------------
    // Internals
    // ------------------------------------------------------------------

    private SpriteAnimation select(EntityStateDTO current) {
        Map<Direction, SpriteAnimation> set = current.walking() ? this.walk : this.idle;
        return set.get(current.direction());
    }
}

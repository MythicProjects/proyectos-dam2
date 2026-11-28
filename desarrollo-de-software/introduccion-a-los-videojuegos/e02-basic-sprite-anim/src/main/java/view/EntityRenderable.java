package view;

import java.awt.image.BufferedImage;

import contract.EntityStateDTO;

/** What the view keeps for one model entity: which asset it draws, its animation and its last state. */
final class EntityRenderable {

    private final int entityId;
    private final String assetId;
    private final SpriteAnimation animation;
    private volatile EntityStateDTO state;   // written by Render, read by Swing

    EntityRenderable(int entityId, String assetId, BufferedImage[] frames, int fps) {
        this.entityId = entityId;
        this.assetId = assetId;
        this.animation = new SpriteAnimation(frames, fps);
    }

    void start() {
        this.animation.start("Animation " + this.entityId);
    }

    int entityId() { return this.entityId; }
    String assetId() { return this.assetId; }
    BufferedImage frame() { return this.animation.frame(); }
    int animationFps() { return this.animation.fps(); }
    EntityStateDTO state() { return this.state; }

    void play() { this.animation.play(); }
    void pause() { this.animation.pause(); }
    void stop() { this.animation.stop(); }

    void setAnimationFps(int fps) { this.animation.setFps(fps); }
    void setState(EntityStateDTO state) { this.state = state; }
}

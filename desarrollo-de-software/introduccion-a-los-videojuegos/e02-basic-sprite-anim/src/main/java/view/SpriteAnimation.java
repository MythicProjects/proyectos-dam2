package view;

import java.awt.image.BufferedImage;

/** Shared frames, the current frame index, its speed and its own thread. */
final class SpriteAnimation implements Runnable {

    static final int MIN_FPS = 1;
    static final int MAX_FPS = 30;

    private final BufferedImage[] frames;   // shared through the pool, never modified

    // Written by one thread, read by another
    private volatile int frameIndex;
    private volatile int fps;
    private volatile boolean playing;

    SpriteAnimation(BufferedImage[] frames, int fps) {
        this.frames = frames;
        setFps(fps);
    }

    void start(String threadName) {
        Thread thread = new Thread(this, threadName);
        thread.setDaemon(true);             // closes with the window
        thread.start();
    }

    /** Wait one frame, show the next one if playing, repeat. */
    @Override
    public void run() {
        while (true) {
            try {
                Thread.sleep(1000 / this.fps);
            } catch (InterruptedException e) {
                return;
            }
            advance();
        }
    }

    private synchronized void advance() {
        if (this.playing) {
            this.frameIndex = (this.frameIndex + 1) % this.frames.length;   // loops back to 0
        }
    }

    void play() { this.playing = true; }
    void pause() { this.playing = false; }

    synchronized void stop() {
        this.playing = false;
        this.frameIndex = 0;
    }

    BufferedImage frame() { return this.frames[this.frameIndex]; }
    int fps() { return this.fps; }

    void setFps(int fps) { this.fps = Math.clamp(fps, MIN_FPS, MAX_FPS); }   // 0 would divide by zero
}

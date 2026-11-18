package view;

import java.awt.Graphics2D;
import java.awt.geom.AffineTransform;
import java.awt.image.BufferedImage;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;

import contract.Direction;

final class SpritePool {
    static final String IDLE = "idle";
    static final String WALK = "walk";

    private static final String[] STATES = { IDLE, WALK };

    private final Map<String, BufferedImage[]> sequence = new HashMap<>();
    private final Set<String> assets = new TreeSet<>();

    // ------------------------------------------------------------------
    // Loading
    // ------------------------------------------------------------------

    // --- loads every idle/walk strip of an asset once: /sprites/<assetId>/<state>-<direction>.png
    void loadAsset(String assetId) {
        if (this.assets.contains(assetId)) {
            return;
        }
        for (String state : STATES) {
            for (Direction direction : Direction.values()) {
                String file = state + "-" + direction.name().toLowerCase();
                loadStrip(assetId + "/" + file, "/sprites/" + assetId + "/" + file + ".png");
            }
        }
        this.assets.add(assetId);
    }

    // --- one row of square frames
    void loadStrip(String name, String resource) {
        requireNew(name);
        BufferedImage probe = SpriteSheet.peek(resource);
        if (probe.getWidth() % probe.getHeight() != 0) {
            throw new IllegalArgumentException("Strip frames are not square: " + resource);
        }

        int count = probe.getWidth() / probe.getHeight();
        this.sequence.put(name, new SpriteSheet(resource, count, 1, count).frames());
    }

    void load(String name, String resource, int columns, int rows, int frameCount) {
        requireNew(name);
        SpriteSheet sheet = new SpriteSheet(resource, columns, rows, frameCount);
        this.sequence.put(name, sheet.frames());
    }

    void loadMirrored(String name, String sourceName) {
        requireNew(name);
        BufferedImage[] source = get(sourceName);
        BufferedImage[] mirrored = new BufferedImage[source.length];
        for (int i = 0; i < source.length; i++) {
            mirrored[i] = mirror(source[i]);
        }

        this.sequence.put(name, mirrored);
    }

    // ------------------------------------------------------------------
    // Queries
    // ------------------------------------------------------------------

    // --- the same array for every caller: animations share the frames, never modify them
    BufferedImage[] get(String name) {
        BufferedImage[] frames = this.sequence.get(name);
        if (frames == null) {
            throw new IllegalArgumentException("Unknown sequence: " + name);
        }
        return frames;
    }

    BufferedImage[] get(String assetId, String state, Direction direction) {
        requireAsset(assetId);
        return get(assetId + "/" + state + "-" + direction.name().toLowerCase());
    }

    boolean contains(String name) {
        return this.sequence.containsKey(name);
    }

    void requireAsset(String assetId) {
        if (!this.assets.contains(assetId)) {
            throw new IllegalArgumentException("Unknown assetId '" + assetId + "'; loaded assets: " + this.assets);
        }
    }

    // ------------------------------------------------------------------
    // Internals
    // ------------------------------------------------------------------

    private void requireNew(String name) {
        if (this.sequence.containsKey(name)) {
            throw new IllegalArgumentException("Sequence already loaded: " + name);
        }
    }

    private static BufferedImage mirror(BufferedImage image) {
        int width = image.getWidth();
        BufferedImage copy = new BufferedImage(width, image.getHeight(), BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = copy.createGraphics();
        try {
            AffineTransform flip = new AffineTransform(-1, 0, 0, 1, width, 0);
            g.drawImage(image, flip, null);
        } finally {
            g.dispose();
        }

        return copy;
    }
}

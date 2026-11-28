package view;

import java.awt.image.BufferedImage;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Every asset's frames, loaded once and shared by all the entities that use it. */
final class SpritePool {

    private final Map<String, BufferedImage[]> sheets = new HashMap<>();

    SpritePool(List<SpriteAsset> catalog) {
        for (SpriteAsset asset : catalog) {
            if (this.sheets.containsKey(asset.assetId())) {
                throw new IllegalArgumentException("Duplicate asset: " + asset.assetId());
            }
            this.sheets.put(asset.assetId(),
                    SpriteSheet.cut(asset.resource(), asset.columns(), asset.rows(), asset.frameCount()));
        }
    }

    BufferedImage[] frames(String assetId) {
        BufferedImage[] frames = this.sheets.get(assetId);
        if (frames == null) {
            throw new IllegalArgumentException("Unknown asset: " + assetId);
        }
        return frames;
    }
}

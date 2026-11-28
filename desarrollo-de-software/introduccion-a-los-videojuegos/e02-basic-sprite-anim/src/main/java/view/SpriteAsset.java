package view;

/** One catalog entry: a sprite sheet that holds a single animation. */
public record SpriteAsset(String assetId, String resource, int columns, int rows, int frameCount) {}

package view;

import java.awt.Graphics2D;
import java.awt.image.BufferedImage;

final class TileBackground {

    private TileBackground() {}

    // ------------------------------------------------------------------
    // Composition
    // ------------------------------------------------------------------

    // --- draws every tile of the layout once into a single image
    static BufferedImage compose(BufferedImage[] tiles, int[][] layout) {
        validate(layout, tiles.length);
        int tileSize = tiles[0].getWidth();
        int rows = layout.length;
        int columns = layout[0].length;

        BufferedImage image = new BufferedImage(columns * tileSize, rows * tileSize, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = image.createGraphics();
        try {
            for (int row = 0; row < rows; row++) {
                for (int column = 0; column < columns; column++) {
                    g.drawImage(tiles[layout[row][column]], column * tileSize, row * tileSize, null);
                }
            }
        } finally {
            g.dispose();
        }
        return image;
    }

    // ------------------------------------------------------------------
    // Internals
    // ------------------------------------------------------------------

    private static void validate(int[][] layout, int tileCount) {
        if (layout == null || layout.length == 0 || layout[0].length == 0) {
            throw new IllegalArgumentException("Layout must have at least one row and one column");
        }
        int columns = layout[0].length;
        for (int row = 0; row < layout.length; row++) {
            if (layout[row].length != columns) {
                throw new IllegalArgumentException("Row " + row + " has " + layout[row].length
                        + " columns, expected " + columns);
            }
            for (int column = 0; column < columns; column++) {
                int tile = layout[row][column];
                if (tile < 0 || tile >= tileCount) {
                    throw new IllegalArgumentException("Tile " + tile + " at (" + row + ", " + column
                            + ") is outside the tileset 0.." + (tileCount - 1));
                }
            }
        }
    }
}

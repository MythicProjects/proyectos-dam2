package model;

final class TileMap implements Walkable {
    private final int[][] layout;
    private final int tileSize;
    private volatile boolean[][] solid;

    // ------------------------------------------------------------------
    // Construction
    // ------------------------------------------------------------------

    TileMap(int[][] layout, int tileSize) {
        if (tileSize <= 0) {
            throw new IllegalArgumentException("Tile size must be positive: " + tileSize);
        }
        this.tileSize = tileSize;
        this.layout = validateCopy(layout);
    }

    // ------------------------------------------------------------------
    // Queries
    // ------------------------------------------------------------------

    int rows() { return this.layout.length; }
    int columns() { return this.layout[0].length; }
    int tileSize() { return this.tileSize; }

    int[][] layout() {
        int[][] copy = new int[this.layout.length][];
        for (int row = 0; row < this.layout.length; row++) {
            copy[row] = this.layout[row].clone();
        }
        return copy;
    }

    // ------------------------------------------------------------------
    // Collisions
    // ------------------------------------------------------------------

    void setSolidTiles(int... solidTiles) {
        boolean[][] grid = new boolean[rows()][columns()];
        for (int row = 0; row < rows(); row++) {
            for (int column = 0; column < columns(); column++) {
                grid[row][column] = contains(solidTiles, this.layout[row][column]);
            }
        }
        this.solid = grid;
    }

    // --- '#' is solid, '.' is free
    void setObstacles(String[] rows) {
        if (rows.length != rows()) {
            throw new IllegalArgumentException("Obstacles have " + rows.length + " rows, map has " + rows());
        }
        boolean[][] grid = new boolean[rows()][columns()];
        for (int row = 0; row < rows(); row++) {
            if (rows[row].length() != columns()) {
                throw new IllegalArgumentException("Obstacle row " + row + " has " + rows[row].length()
                        + " columns, map has " + columns());
            }
            for (int column = 0; column < columns(); column++) {
                char cell = rows[row].charAt(column);
                if (cell != '#' && cell != '.') {
                    throw new IllegalArgumentException("Unknown obstacle '" + cell + "' at (" + row + ", " + column + ")");
                }
                grid[row][column] = cell == '#';
            }
        }
        this.solid = grid;
    }

    // --- movement threads call this; false outside the map or on any solid cell
    @Override
    public boolean isFree(double x, double y, int width, int height) {
        if (x < 0 || y < 0 || x + width > columns() * this.tileSize || y + height > rows() * this.tileSize) {
            return false;
        }
        boolean[][] grid = this.solid;
        if (grid == null) {
            return true;
        }
        int firstColumn = (int) (x / this.tileSize);
        int lastColumn = (int) ((x + width - 0.001) / this.tileSize);
        int firstRow = (int) (y / this.tileSize);
        int lastRow = (int) ((y + height - 0.001) / this.tileSize);

        for (int row = firstRow; row <= lastRow; row++) {
            for (int column = firstColumn; column <= lastColumn; column++) {
                if (grid[row][column]) {
                    return false;
                }
            }
        }
        return true;
    }

    // ------------------------------------------------------------------
    // Internals
    // ------------------------------------------------------------------

    private static int[][] validateCopy(int[][] layout) {
        if (layout == null || layout.length == 0 || layout[0].length == 0) {
            throw new IllegalArgumentException("Layout must have at least one row and one column");
        }

        int columns = layout[0].length;
        int[][] copy = new int[layout.length][];

        for (int row = 0; row < layout.length; row++) {
            if (layout[row].length != columns) {
                throw new IllegalArgumentException("Row " + row + " has " + layout[row].length
                        + " columns, expected " + columns);
            }
            for (int column = 0; column < columns; column++) {
                if (layout[row][column] < 0) {
                    throw new IllegalArgumentException("Tile " + layout[row][column] + " at (" + row + ", "
                            + column + ") is negative");
                }
            }
            copy[row] = layout[row].clone();
        }

        return copy;
    }

    private static boolean contains(int[] values, int value) {
        for (int candidate : values) {
            if (candidate == value) {
                return true;
            }
        }
        return false;
    }
}

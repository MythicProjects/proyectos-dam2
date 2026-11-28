package matrix.model;

/** Model: plain data holder for a matrix of integers. */
public class Matrix {

    private final int[][] data;

    public Matrix(int rows, int cols) {
        if (rows <= 0 || cols <= 0) {
            throw new IllegalArgumentException("Rows and cols must be > 0");
        }
        this.data = new int[rows][cols];
    }

    public Matrix(int[][] values) {
        if (values == null || values.length == 0 || values[0].length == 0) {
            throw new IllegalArgumentException("Matrix cannot be empty");
        }
        int cols = values[0].length;
        this.data = new int[values.length][cols];
        for (int i = 0; i < values.length; i++) {
            if (values[i].length != cols) {
                throw new IllegalArgumentException("All rows must have the same length");
            }
            System.arraycopy(values[i], 0, data[i], 0, cols);
        }
    }

    public int getRows() {
        return data.length;
    }

    public int getCols() {
        return data[0].length;
    }

    public int get(int row, int col) {
        return data[row][col];
    }

    public void set(int row, int col, int value) {
        data[row][col] = value;
    }

    public boolean sameSizeAs(Matrix other) {
        return getRows() == other.getRows() && getCols() == other.getCols();
    }
}

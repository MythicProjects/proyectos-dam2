package matrix.controller;

import matrix.model.Matrix;

/** Computes ONE cell of the result: c[row][col] = a[row][col] + b[row][col]. */
public class CellWorker implements Runnable {

    private final Matrix a;
    private final Matrix b;
    private final Matrix c;
    private final int row;
    private final int col;

    public CellWorker(Matrix a, Matrix b, Matrix c, int row, int col) {
        this.a = a;
        this.b = b;
        this.c = c;
        this.row = row;
        this.col = col;
    }

    @Override
    public void run() {
        int x = a.get(row, col);
        int y = b.get(row, col);
        int result = x + y;
        // Each worker writes a different cell, so no synchronization is needed.
        c.set(row, col, result);
        System.out.printf("[%s] c[%d][%d] = %d + %d = %d%n",
                Thread.currentThread().getName(), row, col, x, y, result);
    }
}

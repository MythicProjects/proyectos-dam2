package matrix;

import matrix.controller.MatrixController;
import matrix.model.Matrix;

public class Main {

    public static void main(String[] args) {
        Matrix a = new Matrix(new int[][] {
                {1, 2, 3},
                {4, 5, 6},
                {7, 8, 9}
        });
        Matrix b = new Matrix(new int[][] {
                {9, 8, 7},
                {6, 5, 4},
                {3, 2, 1}
        });

        try {
            new MatrixController().sum(a, b);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            System.err.println("Main thread interrupted");
        } catch (IllegalArgumentException e) {
            System.err.println("Invalid input: " + e.getMessage());
        }
    }
}

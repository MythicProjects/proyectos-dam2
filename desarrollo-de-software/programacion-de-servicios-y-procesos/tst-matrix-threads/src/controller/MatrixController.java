package matrix.controller;

import java.util.ArrayList;
import java.util.List;

import matrix.model.Matrix;

/** Controller: launches one thread per cell sum plus one thread that prints the result. */
public class MatrixController {

    public Matrix sum(Matrix a, Matrix b) throws InterruptedException {
        if (!a.sameSizeAs(b)) {
            throw new IllegalArgumentException("Matrices must have the same dimensions");
        }

        Matrix c = new Matrix(a.getRows(), a.getCols());
        List<Thread> workers = new ArrayList<>(a.getRows() * a.getCols());

        for (int i = 0; i < a.getRows(); i++) {
            for (int j = 0; j < a.getCols(); j++) {
                Thread t = new Thread(new CellWorker(a, b, c, i, j),
                        "Cell-" + i + "-" + j);
                workers.add(t);
                t.start();
            }
        }

        PrinterThread printer = new PrinterThread(workers, c);
        printer.start();
        printer.join();

        System.out.printf("Total threads: %d workers + 1 printer = %d%n",
                workers.size(), workers.size() + 1);
        return c;
    }
}

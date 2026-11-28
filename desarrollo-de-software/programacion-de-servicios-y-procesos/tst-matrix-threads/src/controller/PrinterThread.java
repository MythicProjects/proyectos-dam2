package matrix.controller;

import java.util.List;

import matrix.model.Matrix;

/** Waits for every CellWorker thread and then draws the result matrix. */
public class PrinterThread extends Thread {

    private final List<Thread> workers;
    private final Matrix result;

    public PrinterThread(List<Thread> workers, Matrix result) {
        super("Printer");
        this.workers = workers;
        this.result = result;
    }

    @Override
    public void run() {
        try {
            for (Thread worker : workers) {
                worker.join(); // join() also guarantees we see the values written by the worker
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            System.err.println("[Printer] Interrupted before all cells were computed");
            return;
        }
        printMatrix();
    }

    private void printMatrix() {
        StringBuilder sb = new StringBuilder("\n[" + getName() + "] Result matrix C:\n");
        for (int i = 0; i < result.getRows(); i++) {
            sb.append("| ");
            for (int j = 0; j < result.getCols(); j++) {
                sb.append(String.format("%5d ", result.get(i, j)));
            }
            sb.append("|\n");
        }
        System.out.print(sb);
    }
}

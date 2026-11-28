package main;

import com.formdev.flatlaf.intellijthemes.FlatDarkFlatIJTheme;

import model.Model;
import presenter.Presenter;
import view.View;

public class Main {

    // ------------------------------------------------------------------
    // Entry point
    // ------------------------------------------------------------------

    public static void main(String[] args) {
        FlatDarkFlatIJTheme.setup(); // Es el tema

        // app ------
        Model model = new Model();
        View view = new View(Level.ASSETS);
        view.setRenderFps(72);
        Level.populate(model, view);

        Presenter presenter = new Presenter(model, view);
        presenter.setFpsLimits(1, 144);

        presenter.start();
    }
}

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
        FlatDarkFlatIJTheme.setup();

        Model model = new Model();
        View view = new View();
        view.setRenderFps(60);
        Level.populate(model, view);

        Presenter presenter = new Presenter(model, view);
        presenter.setFpsLimits(1, 60);

        presenter.start();
    }
}

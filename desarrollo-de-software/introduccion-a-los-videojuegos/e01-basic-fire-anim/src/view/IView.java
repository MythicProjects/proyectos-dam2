package view;

import presenter.IPresenter;

public interface IView {
    void setPresenter(IPresenter presenter);
    void start();
    void showValues(int width, int height, int sparks, int coolPoints, int randomizer);
}

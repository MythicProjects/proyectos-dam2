package presenter;

import java.awt.image.BufferedImage;

public interface IPresenter {

    void start();
    BufferedImage getImage(); // devuelve imagen -> BufferedImage, clase que permite obtener la imagen / pixeles

    // Control panel
    void play();
    void pause();
    void stop();

    // Data panel
    void setResolution(int width, int height);
    void setSparksPercentage(int p);
    void setCoolPointsPercentage(int p);
    void setRandomizer(int r);
}

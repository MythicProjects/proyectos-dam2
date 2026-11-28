package model;

import java.awt.image.BufferedImage;

public interface IModel {
    // Botones del control panel
    void play();
    void pause();
    void stop();

    void update();
    BufferedImage getImage();

    // Valores actuales -> para rellenar el data panel al arrancar
    int getWidth();
    int getHeight();
    int getSparksPercentage();
    int getCoolPointsPercentage();
    int getRandomizer();

    // Cambios desde el data panel
    void setResolution(int width, int height);
    void setSparksPercentage(int p);
    void setCoolPointsPercentage(int p);
    void setRandomizer(int r);
}

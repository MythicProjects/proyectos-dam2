package view;

import java.awt.Canvas;
import java.awt.Color;
import java.awt.Graphics;
import java.awt.image.BufferedImage;

public class Viewer extends Canvas{
    private BufferedImage image;


    public void setImage(BufferedImage image){
        this.image = image; // Guarda imagen
        
        repaint(); // Vuelve a dibujar -> Canvas
    }

    // Funciones que vienen del Canvas 
    @Override
    public void paint(Graphics g){
        // Fondo negro: los pixeles frios son transparentes y, sin fondo,
        // se veria el frame anterior (por ejemplo al pulsar Stop)
        g.drawImage(image, 0, 0, getWidth(), getHeight(), Color.BLACK, null);
    }

    @Override 
    public void update(Graphics g){
        paint(g);
    }
}

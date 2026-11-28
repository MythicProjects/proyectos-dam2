package view;

import java.awt.BorderLayout;
import java.awt.Dimension;
import java.awt.image.BufferedImage;

import javax.swing.JFrame;
import javax.swing.JPanel;

import presenter.IPresenter;

public class View implements IView, Runnable{

    private IPresenter presenter;
        
    private final JFrame frame;
    private final Viewer viewer;
    private final ControlPanel controlPanel;
    private final DataPanel dataPanel;
    
    private final int FRAME_MS = 16;


    public View(){
        viewer = new Viewer();
        controlPanel = new ControlPanel();
        dataPanel = new DataPanel();

        // Panel izquierdo: botones arriba, datos debajo
        JPanel leftPanel = new JPanel(new BorderLayout());
        leftPanel.add(controlPanel, BorderLayout.NORTH);
        leftPanel.add(dataPanel, BorderLayout.SOUTH);

        frame = new JFrame("Fire Animation");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setLayout(new BorderLayout());

        frame.add(leftPanel, BorderLayout.WEST);
        frame.add(viewer, BorderLayout.CENTER); // Añadimos viewer a la ventana principal
    }

    @Override
    public void setPresenter(IPresenter presenter) {
        this.presenter = presenter;
        controlPanel.setPresenter(presenter);
        dataPanel.setPresenter(presenter);
    }

    @Override
    public void showValues(int width, int height, int sparks, int coolPoints, int randomizer){
        dataPanel.showValues(width, height, sparks, coolPoints, randomizer);
    }

    @Override 
    public void start(){
        // El tamaño de la ventana se define gracias a esto
        BufferedImage first = presenter.getImage();

        // usamos first para settear la ventana
        viewer.setPreferredSize(new Dimension(first.getWidth(), first.getHeight()));
        viewer.setImage(first);

        // Frame - ventana principal
        frame.pack();
        frame.setVisible(true);

        // Hilos - inicia hilo de view para renderizar
        Thread thread = new Thread(this, "fire-view");
        thread.setDaemon(true);
        thread.start();
    }

    @Override 
    public void run(){
        while (true) { 
            viewer.setImage(presenter.getImage());
            
            try{
                Thread.sleep(FRAME_MS);
            }catch (InterruptedException e){
                return;
            }
        }
    }
}
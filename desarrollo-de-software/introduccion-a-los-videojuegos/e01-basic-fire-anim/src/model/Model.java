package model;

import java.awt.image.BufferedImage;

public class Model implements IModel, Runnable{
    // Estados posibles de la animacion
    private enum State { STOPPED, RUNNING, PAUSED }
    private volatile State state = State.STOPPED;
    private Thread thread;

    private final int frameMS = 33; // ~ 30 FPS;

    // No son final: al cambiar la resolucion se crean de nuevo
    private Fire fire;
    private Render render;

    public Model(){
        fire = new Fire(200, 200);
        render = new Render(fire.getWidth(), fire.getHeight(), Palette.createPalette());
    }

    @Override 
    public synchronized void play(){
        state = State.RUNNING;

        if (thread == null){ // Solo creamos el hilo si no hay uno funcionando
            thread = new Thread(this, "Model-Fire");
            thread.setDaemon(true); // el hilo se cierra solo al cerrar el programa
            thread.start(); // El hilo ejecuta
        }
    }

    @Override
    public synchronized void pause(){
        // Pause funciona como interruptor: pausa o reanuda
        if (state == State.RUNNING){
            state = State.PAUSED;
        } else if (state == State.PAUSED){
            state = State.RUNNING;
        }
    }

    @Override
    public synchronized void stop(){
        state = State.STOPPED; // el hilo terminara en la siguiente vuelta
        fire.clear();          // el fuego vuelve a negro
    }

    @Override 
    public void run() {
        while (true) {
            synchronized (this){
                if (state == State.STOPPED){
                    thread = null; // asi Play puede crear un hilo nuevo
                    return;
                }
                if (state == State.RUNNING){
                    update();
                }
                // PAUSED -> no actualiza, el fuego se queda congelado
            }
            try{
                Thread.sleep(frameMS);
            }catch (InterruptedException e){
                return;
            }
        }
    }

    @Override 
    public synchronized void update(){
        fire.sparksGeneration();
        fire.coolPointsGeneration();
        fire.updateFlames();
    }

    @Override
    public synchronized BufferedImage getImage(){
        return render.getImage(fire);
    }

    @Override public synchronized int getWidth() { return fire.getWidth(); }
    @Override public synchronized int getHeight() { return fire.getHeight(); }
    @Override public synchronized int getSparksPercentage() { return fire.getSparksPercentage(); }
    @Override public synchronized int getCoolPointsPercentage() { return fire.getCoolPointsPercentage(); }
    @Override public synchronized int getRandomizer() { return fire.getRandomizer(); }

    @Override
    public synchronized void setResolution(int width, int height){
        // La matriz de temperaturas tiene tamaño fijo -> creamos un fuego nuevo
        // y le pasamos las variables que tenia el anterior
        Fire newFire = new Fire(width, height);
        newFire.setSparksPercentage(fire.getSparksPercentage());
        newFire.setCoolPointsPercentage(fire.getCoolPointsPercentage());
        newFire.setRandomizer(fire.getRandomizer());

        fire = newFire;
        render = new Render(width, height, Palette.createPalette());
    }

    @Override public synchronized void setSparksPercentage(int p) { fire.setSparksPercentage(p); }
    @Override public synchronized void setCoolPointsPercentage(int p) { fire.setCoolPointsPercentage(p); }
    @Override public synchronized void setRandomizer(int r) { fire.setRandomizer(r); }
}

package view;

import java.awt.FlowLayout;

import javax.swing.JButton;
import javax.swing.JPanel;

import presenter.IPresenter;

// Panel con los botones para controlar la animacion
public class ControlPanel extends JPanel {
    private IPresenter presenter;

    public ControlPanel(){
        setLayout(new FlowLayout());

        JButton playButton = new JButton("Play");
        JButton pauseButton = new JButton("Pause");
        JButton stopButton = new JButton("Stop");

        // Cada boton avisa al presenter, nunca al modelo directamente
        playButton.addActionListener(e -> presenter.play());
        pauseButton.addActionListener(e -> presenter.pause());
        stopButton.addActionListener(e -> presenter.stop());

        add(playButton);
        add(pauseButton);
        add(stopButton);
    }

    public void setPresenter(IPresenter presenter){ this.presenter = presenter; }
}

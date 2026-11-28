package view;

import java.awt.GridLayout;

import javax.swing.JButton;
import javax.swing.JLabel;
import javax.swing.JPanel;
import javax.swing.JSlider;
import javax.swing.JSpinner;
import javax.swing.SpinnerNumberModel;

import presenter.IPresenter;

// Panel con los datos del fuego: resolucion y variables
public class DataPanel extends JPanel {
    private IPresenter presenter;

    private final JSpinner widthSpinner;
    private final JSpinner heightSpinner;
    private final JSlider sparksSlider;
    private final JSlider coolPointsSlider;
    private final JSlider randomizerSlider;

    public DataPanel(){
        setLayout(new GridLayout(0, 2, 8, 8)); // filas automaticas, 2 columnas: etiqueta | control

        // Resolucion: (valor inicial, minimo, maximo, paso)
        widthSpinner = new JSpinner(new SpinnerNumberModel(600, 16, 1920, 10));
        heightSpinner = new JSpinner(new SpinnerNumberModel(600, 16, 1080, 10));
        JButton applyButton = new JButton("Apply");

        // Variables del fuego: (minimo, maximo, valor inicial)
        sparksSlider = new JSlider(0, 100, 40);
        coolPointsSlider = new JSlider(0, 100, 30);
        randomizerSlider = new JSlider(0, 10, 2);

        add(new JLabel("Width"));
        add(widthSpinner);
        add(new JLabel("Height"));
        add(heightSpinner);
        add(new JLabel(""));
        add(applyButton);
        add(new JLabel("Sparks %"));
        add(sparksSlider);
        add(new JLabel("Cool points %"));
        add(coolPointsSlider);
        add(new JLabel("Randomizer"));
        add(randomizerSlider);

        // La resolucion se aplica con el boton (crear el fuego de nuevo es costoso)
        applyButton.addActionListener(e -> presenter.setResolution(
            (int) widthSpinner.getValue(), (int) heightSpinner.getValue()));

        // Los sliders se aplican al momento
        sparksSlider.addChangeListener(e -> presenter.setSparksPercentage(sparksSlider.getValue()));
        coolPointsSlider.addChangeListener(e -> presenter.setCoolPointsPercentage(coolPointsSlider.getValue()));
        randomizerSlider.addChangeListener(e -> presenter.setRandomizer(randomizerSlider.getValue()));
    }

    public void setPresenter(IPresenter presenter){ this.presenter = presenter; }

    // Pone en los controles los valores que tiene el modelo
    public void showValues(int width, int height, int sparks, int coolPoints, int randomizer){
        widthSpinner.setValue(width);
        heightSpinner.setValue(height);
        sparksSlider.setValue(sparks);
        coolPointsSlider.setValue(coolPoints);
        randomizerSlider.setValue(randomizer);
    }
}

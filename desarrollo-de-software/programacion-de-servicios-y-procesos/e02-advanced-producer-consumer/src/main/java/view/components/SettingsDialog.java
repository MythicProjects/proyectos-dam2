package view.components;

import java.awt.BorderLayout;
import java.awt.FlowLayout;
import java.awt.Frame;
import java.awt.GridBagConstraints;
import java.awt.GridBagLayout;
import java.awt.Insets;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;
import javax.swing.BorderFactory;
import javax.swing.JComponent;
import javax.swing.JDialog;
import javax.swing.JLabel;
import javax.swing.JPanel;
import javax.swing.JSpinner;
import javax.swing.SpinnerNumberModel;

import view.dto.SettingsVM;
import view.theme.Theme;
import view.theme.Themed;

public class SettingsDialog extends JDialog implements Themed {
    private final JSpinner initialMoney = intSpinner(1, 1_000_000, 10);
    private final JSpinner capacity = intSpinner(1, 10_000, 10);
    private final JSpinner maxQueue = intSpinner(0, 1_000, 1);
    private final JSpinner producerCycleSeconds = doubleSpinner(0.1, 60, 0.1);
    private final JSpinner minEatSeconds = doubleSpinner(0.1, 60, 0.1);
    private final JSpinner maxEatSeconds = doubleSpinner(0.1, 60, 0.1);
    private final JSpinner arrivalSeconds = doubleSpinner(0.1, 60, 0.1);
    private final JSpinner daySeconds = doubleSpinner(1, 600, 1);
    private final JSpinner dayGrowth = doubleSpinner(0, 5, 0.01);
    private final JSpinner producerPrice = intSpinner(0, 1_000_000, 10);
    private final JSpinner upgradePrice = intSpinner(0, 1_000_000, 10);
    private final JSpinner unlockPrice = intSpinner(0, 1_000_000, 10);
    private final JSpinner promoPrice = intSpinner(0, 1_000_000, 10);
    private final JSpinner promoSeconds = intSpinner(1, 600, 1);
    private final JSpinner promoMultiplier = doubleSpinner(1, 10, 0.1);

    private final JPanel form = new JPanel(new GridBagLayout());
    private final JPanel buttons = new JPanel(new FlowLayout(FlowLayout.RIGHT, 8, 8));
    private final RetroButton applyButton = new RetroButton("Apply and new game", null);
    private final RetroButton cancelButton = new RetroButton("Cancel", null);
    private final List<JLabel> labels = new ArrayList<>();

    private Consumer<SettingsVM> applyAction = settings -> { };

    public SettingsDialog(Frame owner) {
        super(owner, "Settings", true);

        form.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));
        int row = 0;
        row = addRow(row, "Initial money", initialMoney);
        row = addRow(row, "Stock capacity", capacity);
        row = addRow(row, "Max queue", maxQueue);
        row = addRow(row, "Producer cycle (s)", producerCycleSeconds);
        row = addRow(row, "Min eat time (s)", minEatSeconds);
        row = addRow(row, "Max eat time (s)", maxEatSeconds);
        row = addRow(row, "Time between customers (s)", arrivalSeconds);
        row = addRow(row, "Day length (s)", daySeconds);
        row = addRow(row, "Demand growth per day", dayGrowth);
        row = addRow(row, "Producer price", producerPrice);
        row = addRow(row, "Upgrade price", upgradePrice);
        row = addRow(row, "Unlock price", unlockPrice);
        row = addRow(row, "Promo price", promoPrice);
        row = addRow(row, "Promo duration (s)", promoSeconds);
        addRow(row, "Promo multiplier", promoMultiplier);

        buttons.add(cancelButton);
        buttons.add(applyButton);

        add(form, BorderLayout.CENTER);
        add(buttons, BorderLayout.SOUTH);

        applyButton.addActionListener(e -> {
            applyAction.accept(getValues());
            setVisible(false);
        });
        cancelButton.addActionListener(e -> setVisible(false));

        setDefaultCloseOperation(JDialog.HIDE_ON_CLOSE);
    }

    // ----------------------------- Public ----------------------------

    public void onApply(Consumer<SettingsVM> action) {
        applyAction = action;
    }

    public void open(SettingsVM settings) {
        setValues(settings);
        pack();
        setLocationRelativeTo(getOwner());
        setVisible(true);
    }

    // ------------------------------ Values ---------------------------

    private void setValues(SettingsVM s) {
        initialMoney.setValue(s.initialMoney());
        capacity.setValue(s.capacity());
        maxQueue.setValue(s.maxQueue());
        producerCycleSeconds.setValue(s.producerCycleSeconds());
        minEatSeconds.setValue(s.minEatSeconds());
        maxEatSeconds.setValue(s.maxEatSeconds());
        arrivalSeconds.setValue(s.arrivalSeconds());
        daySeconds.setValue(s.daySeconds());
        dayGrowth.setValue(s.dayGrowth());
        producerPrice.setValue(s.producerPrice());
        upgradePrice.setValue(s.upgradePrice());
        unlockPrice.setValue(s.unlockPrice());
        promoPrice.setValue(s.promoPrice());
        promoSeconds.setValue(s.promoSeconds());
        promoMultiplier.setValue(s.promoMultiplier());
    }

    private SettingsVM getValues() {
        return new SettingsVM(
                intValue(initialMoney), intValue(capacity), intValue(maxQueue),
                doubleValue(producerCycleSeconds), doubleValue(minEatSeconds), doubleValue(maxEatSeconds),
                doubleValue(arrivalSeconds), doubleValue(daySeconds), doubleValue(dayGrowth),
                intValue(producerPrice), intValue(upgradePrice), intValue(unlockPrice),
                intValue(promoPrice), intValue(promoSeconds), doubleValue(promoMultiplier));
    }

    // ----------------------------- Helpers ---------------------------

    private int addRow(int row, String text, JComponent field) {
        JLabel label = new JLabel(text);
        labels.add(label);

        GridBagConstraints c = new GridBagConstraints();
        c.gridy = row;
        c.insets = new Insets(3, 3, 3, 3);
        c.anchor = GridBagConstraints.WEST;

        c.gridx = 0;
        form.add(label, c);

        c.gridx = 1;
        c.fill = GridBagConstraints.HORIZONTAL;
        c.weightx = 1;
        form.add(field, c);
        return row + 1;
    }

    private static JSpinner intSpinner(int min, int max, int step) {
        return new JSpinner(new SpinnerNumberModel(min, min, max, step));
    }

    private static JSpinner doubleSpinner(double min, double max, double step) {
        return new JSpinner(new SpinnerNumberModel(min, min, max, step));
    }

    private static int intValue(JSpinner spinner) {
        return ((Number) spinner.getValue()).intValue();
    }

    private static double doubleValue(JSpinner spinner) {
        return ((Number) spinner.getValue()).doubleValue();
    }

    // ------------------------------ Theme ----------------------------
    @Override
    public void applyTheme(Theme theme) {
        form.setBackground(theme.paper());
        buttons.setBackground(theme.paper());
        for (JLabel label : labels) {
            label.setForeground(theme.ink());
            label.setFont(theme.uiFont());
        }
        applyButton.applyTheme(theme);
        cancelButton.applyTheme(theme);
    }
}
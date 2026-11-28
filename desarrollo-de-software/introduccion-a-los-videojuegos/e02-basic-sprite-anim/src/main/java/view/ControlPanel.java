package view;

import java.awt.BorderLayout;
import java.awt.Dimension;
import java.awt.FlowLayout;
import java.util.function.IntConsumer;

import javax.swing.JButton;
import javax.swing.JLabel;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JSlider;
import javax.swing.JTable;
import javax.swing.SwingConstants;
import javax.swing.Timer;
import javax.swing.event.CellEditorListener;
import javax.swing.event.ChangeEvent;
import javax.swing.table.DefaultTableCellRenderer;

import contract.IPresenter;

/** The bottom panel: Play / Pause / Stop on top, and the data below. */
final class ControlPanel extends JPanel {

    private static final int REFRESH_MS = 200;          // about 5 times per second

    ControlPanel(IPresenter presenter, EntityTableModel tableModel, Canvas canvas,
            int renderFps, IntConsumer onRenderFps) {
        super(new BorderLayout());

        JPanel buttons = new JPanel(new FlowLayout(FlowLayout.LEFT));
        buttons.add(button("Play", presenter::play));
        buttons.add(button("Pause", presenter::pause));
        buttons.add(button("Stop", presenter::stop));
        add(buttons, BorderLayout.NORTH);

        JLabel renderLabel = new JLabel("Render fps: " + renderFps);
        JSlider renderSlider = new JSlider(View.MIN_RENDER_FPS, View.MAX_RENDER_FPS, renderFps);
        renderSlider.setFocusable(false);               // the arrow keys stay on the canvas
        renderSlider.addChangeListener(e -> {
            renderLabel.setText("Render fps: " + renderSlider.getValue());
            onRenderFps.accept(renderSlider.getValue());
        });
        JLabel realLabel = new JLabel("Real fps: -");
        JPanel general = new JPanel(new FlowLayout(FlowLayout.LEFT));
        general.add(renderLabel);
        general.add(renderSlider);
        general.add(realLabel);

        JTable table = new JTable(tableModel);
        DefaultTableCellRenderer decimals = new DefaultTableCellRenderer();      // dot decimals, as the editor expects
        decimals.setHorizontalAlignment(SwingConstants.RIGHT);
        table.setDefaultRenderer(Double.class, decimals);
        table.putClientProperty("terminateEditOnFocusLost", true);
        table.setPreferredScrollableViewportSize(new Dimension(table.getPreferredSize().width,
                table.getRowHeight() * tableModel.getRowCount()));
        CellEditorListener backToCanvas = new CellEditorListener() {
            @Override public void editingStopped(ChangeEvent e) { canvas.requestFocusInWindow(); }
            @Override public void editingCanceled(ChangeEvent e) { canvas.requestFocusInWindow(); }
        };
        table.getDefaultEditor(Integer.class).addCellEditorListener(backToCanvas);
        table.getDefaultEditor(Double.class).addCellEditorListener(backToCanvas);

        JPanel data = new JPanel(new BorderLayout());
        data.add(general, BorderLayout.NORTH);
        data.add(new JScrollPane(table), BorderLayout.CENTER);
        add(data, BorderLayout.CENTER);

        new Timer(REFRESH_MS, e -> {
            if (!table.isEditing()) {                   // never overwrite the cell being typed
                tableModel.refresh();
            }
            realLabel.setText("Real fps: " + canvas.measuredFps());
        }).start();
    }

    private static JButton button(String label, Runnable onClick) {
        JButton button = new JButton(label);
        button.setFocusable(false);                     // the arrow keys stay on the canvas
        button.addActionListener(e -> onClick.run());
        return button;
    }
}

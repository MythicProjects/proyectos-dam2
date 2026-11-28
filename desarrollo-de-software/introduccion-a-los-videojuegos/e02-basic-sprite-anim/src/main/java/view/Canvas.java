package view;

import java.awt.Color;
import java.awt.Dimension;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;
import java.awt.image.BufferedImage;
import java.util.List;

import javax.swing.JPanel;

import contract.AnimationView;

/** Draws every entity with its current frame and its last state. */
final class Canvas extends JPanel {

    private final List<EntityRenderable> renderables;

    Canvas(List<EntityRenderable> renderables, int width, int height) {
        this.renderables = renderables;
        setPreferredSize(new Dimension(width, height));
        setBackground(Color.DARK_GRAY);
        setFocusable(true);                 // receives the arrow keys
        addMouseListener(new MouseAdapter() {
            @Override
            public void mousePressed(MouseEvent e) {
                requestFocusInWindow();
            }
        });
    }

    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);            // clears the previous frame
        Graphics2D g2 = (Graphics2D) g;
        g2.setRenderingHint(RenderingHints.KEY_INTERPOLATION,
                RenderingHints.VALUE_INTERPOLATION_NEAREST_NEIGHBOR);   // sharp pixels

        for (int i = 0; i < this.renderables.size(); i++) {
            EntityRenderable renderable = this.renderables.get(i);
            AnimationView state = renderable.state();
            if (state == null) {
                continue;                   // not asked for yet
            }
            BufferedImage frame = renderable.frame();
            int width = (int) Math.round(frame.getWidth() * state.scale());
            int height = (int) Math.round(frame.getHeight() * state.scale());
            int left = (int) Math.round(state.x()) - width / 2;     // (x, y) is the center
            int top = (int) Math.round(state.y()) - height / 2;
            g2.drawImage(frame, left, top, width, height, null);
        }
    }
}

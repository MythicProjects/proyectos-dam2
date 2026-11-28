package view;

import java.awt.Color;
import java.awt.Dimension;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.Toolkit;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;
import java.awt.geom.AffineTransform;
import java.awt.image.BufferedImage;
import java.util.List;

import javax.swing.JPanel;

import contract.EntityStateDTO;

/** Draws every entity with its current frame and its last state. */
final class Canvas extends JPanel {

    private final List<EntityRenderable> renderables;

    // Only used on Swing's thread
    private int paintCount;
    private long countStart = System.nanoTime();
    private int measuredFps;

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

    int measuredFps() {
        return this.measuredFps;
    }

    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);            // clears the previous frame
        Graphics2D g2 = (Graphics2D) g;
        g2.setRenderingHint(RenderingHints.KEY_INTERPOLATION,
                RenderingHints.VALUE_INTERPOLATION_NEAREST_NEIGHBOR);   // sharp pixels

        AffineTransform base = g2.getTransform();
        for (int i = 0; i < this.renderables.size(); i++) {
            EntityRenderable renderable = this.renderables.get(i);
            EntityStateDTO state = renderable.state();
            if (state == null) {
                continue;                   // not asked for yet
            }
            BufferedImage frame = renderable.frame();
            int width = (int) Math.round(frame.getWidth() * state.scale());
            int height = (int) Math.round(frame.getHeight() * state.scale());
            g2.translate((int) Math.round(state.x()), (int) Math.round(state.y()));   // (x, y) is the center
            g2.rotate(Math.toRadians(state.rotation()));
            g2.drawImage(frame, -width / 2, -height / 2, width, height, null);
            g2.setTransform(base);
        }
        countFrame();
        Toolkit.getDefaultToolkit().sync();     // flushes the frame now on Linux
    }

    /** Frames really painted during the last second. */
    private void countFrame() {
        this.paintCount++;
        long now = System.nanoTime();
        if (now - this.countStart >= 1_000_000_000L) {
            this.measuredFps = (int) Math.round(this.paintCount * 1e9 / (now - this.countStart));
            this.paintCount = 0;
            this.countStart = now;
        }
    }
}

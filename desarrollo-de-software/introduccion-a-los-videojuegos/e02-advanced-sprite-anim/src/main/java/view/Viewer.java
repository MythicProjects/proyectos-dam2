package view;

import java.awt.Color;
import java.awt.Dimension;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.Toolkit;
import java.awt.image.BufferedImage;
import java.util.List;

import javax.swing.JPanel;

import contract.EntityStateDTO;

final class Viewer extends JPanel {
    private final int scale;
    private final BufferedImage background;
    private final List<EntityRenderable> renderables;

    // ------------------------------------------------------------------
    // Construction
    // ------------------------------------------------------------------

    // --- Swing thread calls this; renderables are drawn in list order
    Viewer(int scale, BufferedImage background, List<EntityRenderable> renderables) {
        this.scale = scale;
        this.background = background;
        this.renderables = renderables;
        setBackground(Color.DARK_GRAY);
        setPreferredSize(new Dimension(background.getWidth() * scale, background.getHeight() * scale));
    }

    // ------------------------------------------------------------------
    // Painting
    // ------------------------------------------------------------------

    // --- Swing thread calls this; draws the background, the sprites and their fps
    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);
        Graphics2D g2 = (Graphics2D) g;

        g2.setRenderingHint(RenderingHints.KEY_INTERPOLATION,
                RenderingHints.VALUE_INTERPOLATION_NEAREST_NEIGHBOR);

        g2.drawImage(this.background, 0, 0,
                this.background.getWidth() * this.scale, this.background.getHeight() * this.scale, null);

        for (EntityRenderable renderable : this.renderables) {
            EntityStateDTO state = renderable.state();
            if (state == null) {
                continue;
            }
            BufferedImage image = renderable.currentFrame();
            int x = (int) Math.round(state.x() * this.scale);
            int y = (int) Math.round(state.y() * this.scale);

            g2.drawImage(image, x, y,
                    image.getWidth() * renderable.scale(), image.getHeight() * renderable.scale(), null);
            g2.setColor(Color.MAGENTA);
            g2.drawString(renderable.fps() + " fps", x, y - 4);
        }

        Toolkit.getDefaultToolkit().sync();
    }
}

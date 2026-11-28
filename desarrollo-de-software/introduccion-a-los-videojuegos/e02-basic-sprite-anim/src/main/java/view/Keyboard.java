package view;

import java.awt.event.KeyAdapter;
import java.awt.event.KeyEvent;
import java.util.EnumSet;
import java.util.Set;

import contract.Arrow;
import contract.IPresenter;

/** Tells the presenter which arrows are held down. Only used on Swing's thread. */
final class Keyboard extends KeyAdapter {

    private final IPresenter presenter;
    private final Set<Arrow> pressed = EnumSet.noneOf(Arrow.class);

    Keyboard(IPresenter presenter) {
        this.presenter = presenter;
    }

    @Override
    public void keyPressed(KeyEvent e) {
        Arrow arrow = arrow(e.getKeyCode());
        if (arrow != null && this.pressed.add(arrow)) {     // false while the key auto-repeats
            this.presenter.setArrow(arrow, true);
        }
    }

    @Override
    public void keyReleased(KeyEvent e) {
        Arrow arrow = arrow(e.getKeyCode());
        if (arrow != null && this.pressed.remove(arrow)) {
            this.presenter.setArrow(arrow, false);
        }
    }

    /** Called when the canvas loses the focus: no key release would ever arrive. */
    void releaseAll() {
        for (Arrow arrow : this.pressed) {
            this.presenter.setArrow(arrow, false);
        }
        this.pressed.clear();
    }

    private static Arrow arrow(int keyCode) {
        return switch (keyCode) {
            case KeyEvent.VK_UP -> Arrow.UP;
            case KeyEvent.VK_DOWN -> Arrow.DOWN;
            case KeyEvent.VK_LEFT -> Arrow.LEFT;
            case KeyEvent.VK_RIGHT -> Arrow.RIGHT;
            default -> null;
        };
    }
}

package view;

import java.util.List;

import javax.swing.table.AbstractTableModel;

import contract.EntityStateDTO;
import contract.IPresenter;

/** One row per entity. Only used on Swing's thread. */
final class EntityTableModel extends AbstractTableModel {

    private static final String[] COLUMNS = { "id", "type", "asset", "anim fps", "x", "y", "rotation", "scale" };
    private static final int ID = 0;
    private static final int TYPE = 1;
    private static final int ASSET = 2;
    private static final int FPS = 3;
    private static final int X = 4;
    private static final int Y = 5;
    private static final int ROTATION = 6;
    private static final int SCALE = 7;

    private final List<EntityRenderable> renderables;
    private final IPresenter presenter;
    private final String[] types;
    private final EntityStateDTO[] states;

    EntityTableModel(List<EntityRenderable> renderables, IPresenter presenter) {
        this.renderables = renderables;
        this.presenter = presenter;
        this.types = new String[renderables.size()];
        this.states = new EntityStateDTO[renderables.size()];
        for (int row = 0; row < this.types.length; row++) {
            this.types[row] = presenter.entityType(renderables.get(row).entityId()).name().toLowerCase();
        }
        refresh();
    }

    /** Asks the presenter for every entity's latest state. */
    void refresh() {
        for (int row = 0; row < this.states.length; row++) {
            this.states[row] = this.presenter.state(this.renderables.get(row).entityId());
        }
        if (this.states.length > 0) {
            fireTableRowsUpdated(0, this.states.length - 1);
        }
    }

    @Override public int getRowCount() { return this.states.length; }
    @Override public int getColumnCount() { return COLUMNS.length; }
    @Override public String getColumnName(int column) { return COLUMNS[column]; }

    @Override
    public Class<?> getColumnClass(int column) {
        return switch (column) {
            case ID, FPS -> Integer.class;
            case TYPE, ASSET -> String.class;
            default -> Double.class;
        };
    }

    @Override
    public boolean isCellEditable(int row, int column) {
        return column >= FPS;
    }

    @Override
    public Object getValueAt(int row, int column) {
        EntityRenderable renderable = this.renderables.get(row);
        EntityStateDTO state = this.states[row];
        return switch (column) {
            case ID -> renderable.entityId();
            case TYPE -> this.types[row];
            case ASSET -> renderable.assetId();
            case FPS -> renderable.animationFps();
            case X -> oneDecimal(state.x());
            case Y -> oneDecimal(state.y());
            case ROTATION -> oneDecimal(state.rotation());
            case SCALE -> oneDecimal(state.scale());
            default -> throw new IllegalArgumentException("Unknown column: " + column);
        };
    }

    /** Animation fps is visual and goes straight to the renderable; the rest goes to the presenter. */
    @Override
    public void setValueAt(Object value, int row, int column) {
        if (!(value instanceof Number number)) {
            return;                         // empty cell: nothing to change
        }
        EntityRenderable renderable = this.renderables.get(row);
        int entityId = renderable.entityId();
        EntityStateDTO state = this.states[row];
        switch (column) {
            case FPS -> renderable.setAnimationFps(number.intValue());
            case X -> this.presenter.setPosition(entityId, number.doubleValue(), state.y());
            case Y -> this.presenter.setPosition(entityId, state.x(), number.doubleValue());
            case ROTATION -> this.presenter.setRotation(entityId, number.doubleValue());
            case SCALE -> this.presenter.setScale(entityId, number.doubleValue());
            default -> throw new IllegalArgumentException("Column not editable: " + column);
        }
        this.states[row] = this.presenter.state(entityId);
        fireTableRowsUpdated(row, row);
    }

    private static double oneDecimal(double value) {
        return Math.round(value * 10) / 10.0;
    }
}

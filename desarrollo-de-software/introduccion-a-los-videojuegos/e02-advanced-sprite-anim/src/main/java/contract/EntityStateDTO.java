package contract;

public record EntityStateDTO(int entityId, double x, double y, Direction direction, boolean walking) {

    public EntityStateDTO {
        if (direction == null) {
            throw new IllegalArgumentException("Entity " + entityId + " has no direction");
        }
    }
}

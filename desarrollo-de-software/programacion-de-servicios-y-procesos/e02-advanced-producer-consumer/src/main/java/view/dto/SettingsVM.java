package view.dto;

public record SettingsVM(
        int initialMoney,
        int capacity,
        int maxQueue,
        double producerCycleSeconds,
        double minEatSeconds,
        double maxEatSeconds,
        double arrivalSeconds,
        double daySeconds,
        double dayGrowth,
        int producerPrice,
        int upgradePrice,
        int unlockPrice,
        int promoPrice,
        int promoSeconds,
        double promoMultiplier) {
}
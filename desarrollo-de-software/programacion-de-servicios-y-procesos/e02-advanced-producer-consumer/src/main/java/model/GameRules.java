package model;

public record GameRules(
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
        double promoMultiplier) 
{
        public static final GameRules DEFAULTS = new GameRules(
                100, 200, 20,
                3.0, 2.0, 5.0,
                2.0, 10.0, 0.10,
                100, 50, 200,
                300, 30, 1.5);
}
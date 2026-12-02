export interface DashboardData {
  stats: {
    totalHabitats: number;
    totalAdoptedCreatures: number;
    averageHappiness: number | null;
    totalDailyFeedCost: number;
    totalDailyBudget: number;
    totalFavorites: number;
    mostDangerousPet: {
      adoptionId: string;
      creatureId: string;
      name: string;
      icon: string;
      planet: string;
      dangerLevel: number;
      habitatId: string;
      habitatName: string;
    } | null;
  };
  breakdowns: {
    byDiet: Array<{ diet: string; count: number }>;
    byPlanet: Array<{ planet: string; count: number }>;
  };
}

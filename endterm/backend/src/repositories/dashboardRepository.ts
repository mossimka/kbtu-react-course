import { avg, count, desc, eq, sum } from 'drizzle-orm';
import { db } from '../db/client.js';
import { adoptions, creatures, favorites, habitats } from '../db/schema.js';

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

/** Computes server-side SQL aggregates and breakdowns for the user's dashboard. */
export async function findDashboardAggregates(userId: string): Promise<DashboardData> {
  const [habitatAgg, adoptionAgg, favoriteAgg, dangerousRows, byDietRows, byPlanetRows] =
    await Promise.all([
      db
        .select({
          totalHabitats: count(),
          totalDailyBudget: sum(habitats.dailyBudget),
        })
        .from(habitats)
        .where(eq(habitats.userId, userId)),
      db
        .select({
          totalAdoptedCreatures: count(),
          averageHappiness: avg(adoptions.happiness),
          totalDailyFeedCost: sum(adoptions.dailyFeedCost),
        })
        .from(adoptions)
        .where(eq(adoptions.userId, userId)),
      db.select({ totalFavorites: count() }).from(favorites).where(eq(favorites.userId, userId)),
      db
        .select({
          adoptionId: adoptions.id,
          creatureId: creatures.id,
          name: creatures.name,
          icon: creatures.icon,
          planet: creatures.planet,
          dangerLevel: creatures.dangerLevel,
          habitatId: habitats.id,
          habitatName: habitats.name,
        })
        .from(adoptions)
        .innerJoin(creatures, eq(adoptions.creatureId, creatures.id))
        .innerJoin(habitats, eq(adoptions.habitatId, habitats.id))
        .where(eq(adoptions.userId, userId))
        .orderBy(desc(creatures.dangerLevel), desc(adoptions.adoptedAt))
        .limit(1),
      db
        .select({
          diet: creatures.diet,
          count: count(),
        })
        .from(adoptions)
        .innerJoin(creatures, eq(adoptions.creatureId, creatures.id))
        .where(eq(adoptions.userId, userId))
        .groupBy(creatures.diet)
        .orderBy(desc(count())),
      db
        .select({
          planet: creatures.planet,
          count: count(),
        })
        .from(adoptions)
        .innerJoin(creatures, eq(adoptions.creatureId, creatures.id))
        .where(eq(adoptions.userId, userId))
        .groupBy(creatures.planet)
        .orderBy(desc(count())),
    ]);

  const totalAdoptedCreatures = Number(adoptionAgg[0]?.totalAdoptedCreatures ?? 0);
  const rawAvgHappiness = adoptionAgg[0]?.averageHappiness;
  const averageHappiness =
    totalAdoptedCreatures > 0 && rawAvgHappiness !== null && rawAvgHappiness !== undefined
      ? Math.round(Number(rawAvgHappiness))
      : null;

  return {
    stats: {
      totalHabitats: Number(habitatAgg[0]?.totalHabitats ?? 0),
      totalAdoptedCreatures,
      averageHappiness,
      totalDailyFeedCost: Math.round(Number(adoptionAgg[0]?.totalDailyFeedCost ?? 0) * 100) / 100,
      totalDailyBudget: Math.round(Number(habitatAgg[0]?.totalDailyBudget ?? 0) * 100) / 100,
      totalFavorites: Number(favoriteAgg[0]?.totalFavorites ?? 0),
      mostDangerousPet: dangerousRows[0] ?? null,
    },
    breakdowns: {
      byDiet: byDietRows.map((row) => ({ diet: row.diet, count: Number(row.count) })),
      byPlanet: byPlanetRows.map((row) => ({ planet: row.planet, count: Number(row.count) })),
    },
  };
}

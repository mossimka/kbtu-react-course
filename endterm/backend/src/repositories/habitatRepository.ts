import { and, asc, count, desc, eq, inArray } from 'drizzle-orm';
import { db } from '../db/client.js';
import { adoptions, creatures, habitats, type Creature, type Habitat } from '../db/schema.js';
import type { CreateHabitatInput, UpdateHabitatInput } from '../schemas/habitatSchemas.js';
import type { PaginatedResponse } from './creatureRepository.js';

export interface HabitatResident {
  adoptionId: string;
  creatureId: string;
  happiness: number;
  dailyFeedCost: number;
  adoptedAt: Date;
  creature: Pick<
    Creature,
    'id' | 'name' | 'icon' | 'planet' | 'diet' | 'temperament' | 'size' | 'dangerLevel'
  >;
}

export interface HabitatWithStats extends Habitat {
  occupancy: number;
  totalDailyFeedCost: number;
  averageHappiness: number | null;
  adoptions: HabitatResident[];
}

async function attachHabitatStats(rows: Habitat[], userId: string): Promise<HabitatWithStats[]> {
  if (rows.length === 0) {
    return [];
  }

  const habitatIds = rows.map((row) => row.id);
  const residentRows = await db
    .select({
      adoptionId: adoptions.id,
      habitatId: adoptions.habitatId,
      creatureId: adoptions.creatureId,
      happiness: adoptions.happiness,
      dailyFeedCost: adoptions.dailyFeedCost,
      adoptedAt: adoptions.adoptedAt,
      creature: {
        id: creatures.id,
        name: creatures.name,
        icon: creatures.icon,
        planet: creatures.planet,
        diet: creatures.diet,
        temperament: creatures.temperament,
        size: creatures.size,
        dangerLevel: creatures.dangerLevel,
      },
    })
    .from(adoptions)
    .innerJoin(creatures, eq(adoptions.creatureId, creatures.id))
    .where(and(eq(adoptions.userId, userId), inArray(adoptions.habitatId, habitatIds)))
    .orderBy(asc(adoptions.adoptedAt));

  const grouped = new Map<string, HabitatResident[]>();
  for (const row of residentRows) {
    const list = grouped.get(row.habitatId) ?? [];
    list.push({
      adoptionId: row.adoptionId,
      creatureId: row.creatureId,
      happiness: row.happiness,
      dailyFeedCost: row.dailyFeedCost,
      adoptedAt: row.adoptedAt,
      creature: row.creature,
    });
    grouped.set(row.habitatId, list);
  }

  return rows.map((habitat) => {
    const residents = grouped.get(habitat.id) ?? [];
    const totalDailyFeedCost =
      Math.round(residents.reduce((sum, item) => sum + item.dailyFeedCost, 0) * 100) / 100;
    const averageHappiness =
      residents.length > 0
        ? Math.round(residents.reduce((sum, item) => sum + item.happiness, 0) / residents.length)
        : null;

    return {
      ...habitat,
      occupancy: residents.length,
      totalDailyFeedCost,
      averageHappiness,
      adoptions: residents,
    };
  });
}

/** Lists habitats owned by the authenticated user with adoption stats. */
export async function findHabitatsByUser(
  userId: string,
  page: number,
  pageSize: number,
): Promise<PaginatedResponse<HabitatWithStats>> {
  const offset = (page - 1) * pageSize;
  const whereClause = eq(habitats.userId, userId);

  const [rows, totalRows] = await Promise.all([
    db
      .select()
      .from(habitats)
      .where(whereClause)
      .orderBy(desc(habitats.createdAt))
      .limit(pageSize)
      .offset(offset),
    db.select({ total: count() }).from(habitats).where(whereClause),
  ]);

  const data = await attachHabitatStats(rows, userId);
  const total = Number(totalRows[0]?.total ?? 0);

  return {
    data,
    meta: {
      total,
      page,
      pageSize,
      totalPages: total === 0 ? 0 : Math.ceil(total / pageSize),
    },
  };
}

/** Finds a single habitat owned by the given user along with its adoption stats. */
export async function findHabitatByIdForUser(
  habitatId: string,
  userId: string,
): Promise<HabitatWithStats | null> {
  const [habitat] = await db
    .select()
    .from(habitats)
    .where(and(eq(habitats.id, habitatId), eq(habitats.userId, userId)))
    .limit(1);

  if (!habitat) {
    return null;
  }

  const [enriched] = await attachHabitatStats([habitat], userId);
  return enriched;
}

/** Creates a new habitat owned by the given user. */
export async function createHabitat(
  userId: string,
  input: CreateHabitatInput,
): Promise<HabitatWithStats> {
  const [created] = await db
    .insert(habitats)
    .values({ ...input, userId })
    .returning();

  const [enriched] = await attachHabitatStats([created], userId);
  return enriched;
}

/** Updates a habitat only if it is owned by the given user. */
export async function updateHabitatForUser(
  habitatId: string,
  userId: string,
  input: UpdateHabitatInput,
): Promise<HabitatWithStats | null> {
  const [updated] = await db
    .update(habitats)
    .set(input)
    .where(and(eq(habitats.id, habitatId), eq(habitats.userId, userId)))
    .returning();

  if (!updated) {
    return null;
  }

  const [enriched] = await attachHabitatStats([updated], userId);
  return enriched;
}

/** Deletes a habitat only if it is owned by the given user. */
export async function deleteHabitatForUser(habitatId: string, userId: string): Promise<boolean> {
  const deleted = await db
    .delete(habitats)
    .where(and(eq(habitats.id, habitatId), eq(habitats.userId, userId)))
    .returning({ id: habitats.id });

  return deleted.length > 0;
}

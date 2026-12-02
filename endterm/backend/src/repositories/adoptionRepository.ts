import { and, count, desc, eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import {
  adoptions,
  creatures,
  habitats,
  type Adoption,
  type Creature,
  type Habitat,
} from '../db/schema.js';
import type { PaginatedResponse } from './creatureRepository.js';

export interface AdoptionWithDetails extends Adoption {
  creature: Pick<
    Creature,
    'id' | 'name' | 'icon' | 'planet' | 'diet' | 'temperament' | 'size' | 'dangerLevel'
  >;
  habitat: Pick<Habitat, 'id' | 'name' | 'environment' | 'size'>;
}

/** Lists adoptions owned by the authenticated user with creature and habitat details. */
export async function findAdoptionsByUser(
  userId: string,
  page: number,
  pageSize: number,
): Promise<PaginatedResponse<AdoptionWithDetails>> {
  const offset = (page - 1) * pageSize;
  const whereClause = eq(adoptions.userId, userId);

  const [rows, totalRows] = await Promise.all([
    db
      .select({
        id: adoptions.id,
        userId: adoptions.userId,
        creatureId: adoptions.creatureId,
        habitatId: adoptions.habitatId,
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
        habitat: {
          id: habitats.id,
          name: habitats.name,
          environment: habitats.environment,
          size: habitats.size,
        },
      })
      .from(adoptions)
      .innerJoin(creatures, eq(adoptions.creatureId, creatures.id))
      .innerJoin(habitats, eq(adoptions.habitatId, habitats.id))
      .where(whereClause)
      .orderBy(desc(adoptions.adoptedAt))
      .limit(pageSize)
      .offset(offset),
    db.select({ total: count() }).from(adoptions).where(whereClause),
  ]);

  const total = Number(totalRows[0]?.total ?? 0);

  return {
    data: rows,
    meta: {
      total,
      page,
      pageSize,
      totalPages: total === 0 ? 0 : Math.ceil(total / pageSize),
    },
  };
}

/** Loads current resident creatures for a habitat owned by the user. */
export async function findHabitatResidentCreatures(
  habitatId: string,
  userId: string,
  executor: Pick<typeof db, 'select'> = db,
): Promise<Creature[]> {
  const rows = await executor
    .select({ creature: creatures })
    .from(adoptions)
    .innerJoin(creatures, eq(adoptions.creatureId, creatures.id))
    .where(and(eq(adoptions.habitatId, habitatId), eq(adoptions.userId, userId)));

  return rows.map((row) => row.creature);
}

/** Checks whether the user has already adopted a specific creature. */
export async function findUserAdoptionForCreature(
  userId: string,
  creatureId: string,
  executor: Pick<typeof db, 'select'> = db,
): Promise<Adoption | null> {
  const [existing] = await executor
    .select()
    .from(adoptions)
    .where(and(eq(adoptions.userId, userId), eq(adoptions.creatureId, creatureId)))
    .limit(1);

  return existing ?? null;
}

/** Deletes an adoption record only if owned by the authenticated user. */
export async function deleteAdoptionForUser(adoptionId: string, userId: string): Promise<boolean> {
  const deleted = await db
    .delete(adoptions)
    .where(and(eq(adoptions.id, adoptionId), eq(adoptions.userId, userId)))
    .returning({ id: adoptions.id });

  return deleted.length > 0;
}

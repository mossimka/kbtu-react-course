import { and, count, desc, eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { creatures, favorites, type Creature } from '../db/schema.js';
import type { PaginatedResponse } from './creatureRepository.js';

/** Lists a user's favorited creatures with pagination. */
export async function findFavoritesByUser(
  userId: string,
  page: number,
  pageSize: number,
): Promise<PaginatedResponse<Creature>> {
  const offset = (page - 1) * pageSize;
  const whereClause = eq(favorites.userId, userId);

  const [rows, totalRows] = await Promise.all([
    db
      .select({ creature: creatures })
      .from(favorites)
      .innerJoin(creatures, eq(favorites.creatureId, creatures.id))
      .where(whereClause)
      .orderBy(desc(favorites.createdAt))
      .limit(pageSize)
      .offset(offset),
    db.select({ total: count() }).from(favorites).where(whereClause),
  ]);

  const total = Number(totalRows[0]?.total ?? 0);

  return {
    data: rows.map((row) => row.creature),
    meta: {
      total,
      page,
      pageSize,
      totalPages: total === 0 ? 0 : Math.ceil(total / pageSize),
    },
  };
}

/** Adds a creature to the user's favorites idempotently. */
export async function addFavorite(userId: string, creatureId: string): Promise<void> {
  await db
    .insert(favorites)
    .values({ userId, creatureId })
    .onConflictDoNothing({ target: [favorites.userId, favorites.creatureId] });
}

/** Removes a creature from the user's favorites. */
export async function removeFavorite(userId: string, creatureId: string): Promise<boolean> {
  const deleted = await db
    .delete(favorites)
    .where(and(eq(favorites.userId, userId), eq(favorites.creatureId, creatureId)))
    .returning({ creatureId: favorites.creatureId });

  return deleted.length > 0;
}

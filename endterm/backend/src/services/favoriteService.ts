import type { Creature } from '../db/schema.js';
import { AppError } from '../errors/AppError.js';
import { findCreatureById, type PaginatedResponse } from '../repositories/creatureRepository.js';
import {
  addFavorite,
  findFavoritesByUser,
  removeFavorite,
} from '../repositories/favoriteRepository.js';
import { isValidUuid } from '../utils/validate.js';

/** Lists a user's favorited creatures with pagination. */
export function listUserFavorites(
  userId: string,
  page: number,
  pageSize: number,
): Promise<PaginatedResponse<Creature>> {
  return findFavoritesByUser(userId, page, pageSize);
}

/** Adds a creature to the authenticated user's favorites. */
export async function addUserFavorite(userId: string, creatureId: string): Promise<Creature> {
  if (!isValidUuid(creatureId)) {
    throw new AppError(404, 'Creature not found');
  }

  const creature = await findCreatureById(creatureId);
  if (!creature) {
    throw new AppError(404, 'Creature not found');
  }

  await addFavorite(userId, creatureId);
  return creature;
}

/** Removes a creature from the authenticated user's favorites. */
export async function removeUserFavorite(userId: string, creatureId: string): Promise<void> {
  if (!isValidUuid(creatureId)) {
    throw new AppError(404, 'Favorite not found');
  }

  const removed = await removeFavorite(userId, creatureId);
  if (!removed) {
    throw new AppError(404, 'Favorite not found');
  }
}

import { AppError } from '../errors/AppError.js';
import type { PaginatedResponse } from '../repositories/creatureRepository.js';
import {
  createHabitat,
  deleteHabitatForUser,
  findHabitatByIdForUser,
  findHabitatsByUser,
  updateHabitatForUser,
  type HabitatWithStats,
} from '../repositories/habitatRepository.js';
import type { CreateHabitatInput, UpdateHabitatInput } from '../schemas/habitatSchemas.js';
import { isValidUuid } from '../utils/validate.js';

const SIZE_RANK = { S: 1, M: 2, L: 3, XL: 4 } as const;

/** Lists habitats owned by the authenticated user. */
export function listUserHabitats(
  userId: string,
  page: number,
  pageSize: number,
): Promise<PaginatedResponse<HabitatWithStats>> {
  return findHabitatsByUser(userId, page, pageSize);
}

/** Fetches a single habitat owned by the user or throws 404. */
export async function getUserHabitatById(
  habitatId: string,
  userId: string,
): Promise<HabitatWithStats> {
  if (!isValidUuid(habitatId)) {
    throw new AppError(404, 'Habitat not found');
  }

  const habitat = await findHabitatByIdForUser(habitatId, userId);
  if (!habitat) {
    throw new AppError(404, 'Habitat not found');
  }

  return habitat;
}

/** Creates a new habitat for the authenticated user. */
export function createUserHabitat(
  userId: string,
  input: CreateHabitatInput,
): Promise<HabitatWithStats> {
  return createHabitat(userId, input);
}

/** Updates a user-owned habitat while preserving existing resident constraints. */
export async function updateUserHabitat(
  habitatId: string,
  userId: string,
  input: UpdateHabitatInput,
): Promise<HabitatWithStats> {
  const existing = await getUserHabitatById(habitatId, userId);

  if (input.capacity !== undefined && input.capacity < existing.occupancy) {
    throw new AppError(
      400,
      `Capacity cannot be less than current occupancy (${existing.occupancy}).`,
    );
  }

  if (input.dailyBudget !== undefined && input.dailyBudget < existing.totalDailyFeedCost) {
    throw new AppError(
      400,
      `Daily budget cannot be less than current feed cost (${existing.totalDailyFeedCost.toFixed(2)}).`,
    );
  }

  if (input.size !== undefined) {
    const newRank = SIZE_RANK[input.size];
    const oversizedResident = existing.adoptions.find(
      (resident) => SIZE_RANK[resident.creature.size] > newRank,
    );
    if (oversizedResident) {
      throw new AppError(
        400,
        `Cannot shrink habitat below resident ${oversizedResident.creature.name} (${oversizedResident.creature.size}).`,
      );
    }
  }

  const updated = await updateHabitatForUser(habitatId, userId, input);
  if (!updated) {
    throw new AppError(404, 'Habitat not found');
  }

  return updated;
}

/** Deletes a user-owned habitat (cascading its adoptions). */
export async function deleteUserHabitat(habitatId: string, userId: string): Promise<void> {
  if (!isValidUuid(habitatId)) {
    throw new AppError(404, 'Habitat not found');
  }

  const deleted = await deleteHabitatForUser(habitatId, userId);
  if (!deleted) {
    throw new AppError(404, 'Habitat not found');
  }
}

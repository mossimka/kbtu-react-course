import { and, eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { adoptions, creatures, habitats, type Adoption } from '../db/schema.js';
import { AppError } from '../errors/AppError.js';
import {
  deleteAdoptionForUser,
  findAdoptionsByUser,
  findHabitatResidentCreatures,
  findUserAdoptionForCreature,
  type AdoptionWithDetails,
} from '../repositories/adoptionRepository.js';
import { findCreatureById, type PaginatedResponse } from '../repositories/creatureRepository.js';
import { findHabitatByIdForUser } from '../repositories/habitatRepository.js';
import type { AdoptionInput } from '../schemas/adoptionSchemas.js';
import { isValidUuid } from '../utils/validate.js';
import { evaluateAdoptionCompatibility, type CompatibilityReport } from './compatibilityService.js';

/** Lists all adoptions belonging to the authenticated user. */
export function listUserAdoptions(
  userId: string,
  page: number,
  pageSize: number,
): Promise<PaginatedResponse<AdoptionWithDetails>> {
  return findAdoptionsByUser(userId, page, pageSize);
}

/** Previews adoption compatibility without persisting any changes. */
export async function previewAdoption(
  userId: string,
  input: AdoptionInput,
): Promise<CompatibilityReport> {
  const [creature, habitat] = await Promise.all([
    findCreatureById(input.creatureId),
    findHabitatByIdForUser(input.habitatId, userId),
  ]);

  if (!creature) {
    throw new AppError(404, 'Creature not found');
  }
  if (!habitat) {
    throw new AppError(404, 'Habitat not found');
  }

  const [residents, existingAdoption] = await Promise.all([
    findHabitatResidentCreatures(habitat.id, userId),
    findUserAdoptionForCreature(userId, creature.id),
  ]);

  const report = evaluateAdoptionCompatibility(creature, habitat, residents);
  if (existingAdoption) {
    return {
      ...report,
      compatible: false,
      conflicts: ['You have already adopted this creature.', ...report.conflicts],
    };
  }

  return report;
}

/** Re-validates compatibility on the server and records an adoption transactionally. */
export async function adoptCreature(
  userId: string,
  input: AdoptionInput,
): Promise<{ data: Adoption; report: CompatibilityReport }> {
  return db.transaction(async (tx) => {
    const [creature] = await tx
      .select()
      .from(creatures)
      .where(eq(creatures.id, input.creatureId))
      .limit(1);
    if (!creature) {
      throw new AppError(404, 'Creature not found');
    }

    const [habitat] = await tx
      .select()
      .from(habitats)
      .where(and(eq(habitats.id, input.habitatId), eq(habitats.userId, userId)))
      .limit(1);
    if (!habitat) {
      throw new AppError(404, 'Habitat not found');
    }

    const existingAdoption = await findUserAdoptionForCreature(userId, creature.id, tx);
    if (existingAdoption) {
      throw new AppError(409, 'You have already adopted this creature');
    }

    const residents = await findHabitatResidentCreatures(habitat.id, userId, tx);
    const report = evaluateAdoptionCompatibility(creature, habitat, residents);

    if (!report.compatible) {
      throw new AppError(400, report.conflicts[0] ?? 'Incompatible adoption', report);
    }

    const [created] = await tx
      .insert(adoptions)
      .values({
        userId,
        creatureId: creature.id,
        habitatId: habitat.id,
        happiness: report.happiness,
        dailyFeedCost: report.dailyFeedCost,
      })
      .returning();

    return { data: created, report };
  });
}

/** Releases an adopted creature owned by the authenticated user. */
export async function releaseAdoption(userId: string, adoptionId: string): Promise<void> {
  if (!isValidUuid(adoptionId)) {
    throw new AppError(404, 'Adoption not found');
  }

  const deleted = await deleteAdoptionForUser(adoptionId, userId);
  if (!deleted) {
    throw new AppError(404, 'Adoption not found');
  }
}

import type { Creature } from '../db/schema.js';
import { AppError } from '../errors/AppError.js';
import {
  findCreatureById,
  findCreatureFacets,
  findCreatures,
  type CreatureFacets,
  type PaginatedResponse,
} from '../repositories/creatureRepository.js';
import type { CreatureQueryInput } from '../schemas/creatureSchemas.js';
import { isValidUuid } from '../utils/validate.js';

/** Lists creatures matching SQL filters, sorting, and pagination parameters. */
export function listCreatures(query: CreatureQueryInput): Promise<PaginatedResponse<Creature>> {
  return findCreatures(query);
}

/** Fetches a single creature by ID or throws 404 when invalid or missing. */
export async function getCreatureById(id: string): Promise<Creature> {
  if (!isValidUuid(id)) {
    throw new AppError(404, 'Creature not found');
  }

  const creature = await findCreatureById(id);
  if (!creature) {
    throw new AppError(404, 'Creature not found');
  }

  return creature;
}

/** Returns distinct planets and enum options for creature filtering. */
export function getCreatureFacets(): Promise<CreatureFacets> {
  return findCreatureFacets();
}

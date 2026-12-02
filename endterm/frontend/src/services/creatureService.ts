import type { PaginatedResponse } from '../types/api.ts';
import type { Creature, CreatureFacets, CreatureFilterParams } from '../types/creature.ts';
import { apiData, apiRequest } from './apiClient.ts';

/** Fetches paginated, server-filtered, and sorted creatures. */
export function fetchCreatures(
  filters: CreatureFilterParams,
  signal?: AbortSignal,
): Promise<PaginatedResponse<Creature>> {
  return apiRequest<PaginatedResponse<Creature>>('/api/creatures', {
    signal,
    params: {
      q: filters.q,
      planet: filters.planet,
      diet: filters.diet,
      temperament: filters.temperament,
      size: filters.size,
      preferredEnvironment: filters.preferredEnvironment,
      dangerMin: filters.dangerMin,
      dangerMax: filters.dangerMax,
      sortBy: filters.sortBy,
      order: filters.order,
      page: filters.page,
      pageSize: filters.pageSize,
    },
  });
}

/** Fetches a single creature's full details by ID. */
export function fetchCreatureById(id: string, signal?: AbortSignal): Promise<Creature> {
  return apiData<Creature>(`/api/creatures/${id}`, { signal });
}

/** Fetches distinct filter options for the creatures catalog. */
export function fetchCreatureFacets(signal?: AbortSignal): Promise<CreatureFacets> {
  return apiRequest<CreatureFacets>('/api/creatures/facets', { signal });
}

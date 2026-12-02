import type { PaginatedResponse } from '../types/api.ts';
import type { Creature } from '../types/creature.ts';
import { apiData, apiDelete, apiRequest } from './apiClient.ts';

/** Fetches the authenticated user's saved favorite creatures. */
export function fetchFavorites(signal?: AbortSignal): Promise<PaginatedResponse<Creature>> {
  return apiRequest<PaginatedResponse<Creature>>('/api/favorites', {
    signal,
    params: { page: 1, pageSize: 100 },
  });
}

/** Adds a creature to the authenticated user's favorites. */
export function addFavorite(creatureId: string): Promise<Creature> {
  return apiData<Creature>('/api/favorites', {
    method: 'POST',
    body: { creatureId },
  });
}

/** Removes a creature from the authenticated user's favorites. */
export function removeFavorite(creatureId: string): Promise<void> {
  return apiDelete(`/api/favorites/${creatureId}`);
}

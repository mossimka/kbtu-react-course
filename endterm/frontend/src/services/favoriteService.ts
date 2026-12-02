import type { PaginatedResponse } from '../types/api.ts';
import type { Creature } from '../types/creature.ts';
import { apiRequest } from './apiClient.ts';

/** Fetches the authenticated user's saved favorite creatures. */
export function fetchFavorites(signal?: AbortSignal): Promise<PaginatedResponse<Creature>> {
  return apiRequest<PaginatedResponse<Creature>>('/api/favorites', {
    signal,
    params: { page: 1, pageSize: 100 },
  });
}

/** Adds a creature to the authenticated user's favorites. */
export async function addFavorite(creatureId: string): Promise<Creature> {
  const response = await apiRequest<{ data: Creature }>('/api/favorites', {
    method: 'POST',
    body: { creatureId },
  });
  return response.data;
}

/** Removes a creature from the authenticated user's favorites. */
export async function removeFavorite(creatureId: string): Promise<void> {
  await apiRequest<{ message: string }>(`/api/favorites/${creatureId}`, {
    method: 'DELETE',
  });
}

import type { PaginatedResponse } from '../types/api.ts';
import type { Habitat, HabitatFormValues } from '../types/habitat.ts';
import { apiData, apiDelete, apiRequest } from './apiClient.ts';

/** Lists habitats owned by the authenticated user. */
export function fetchHabitats(signal?: AbortSignal): Promise<PaginatedResponse<Habitat>> {
  return apiRequest<PaginatedResponse<Habitat>>('/api/habitats', {
    signal,
    params: { page: 1, pageSize: 50 },
  });
}

/** Creates a new habitat for the authenticated user. */
export function createHabitat(values: HabitatFormValues): Promise<Habitat> {
  return apiData<Habitat>('/api/habitats', {
    method: 'POST',
    body: values,
  });
}

/** Updates an existing habitat owned by the authenticated user. */
export function updateHabitat(id: string, values: HabitatFormValues): Promise<Habitat> {
  return apiData<Habitat>(`/api/habitats/${id}`, {
    method: 'PUT',
    body: values,
  });
}

/** Deletes a user-owned habitat. */
export function deleteHabitat(id: string): Promise<void> {
  return apiDelete(`/api/habitats/${id}`);
}

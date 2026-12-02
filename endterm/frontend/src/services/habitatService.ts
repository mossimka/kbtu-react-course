import type { PaginatedResponse } from '../types/api.ts';
import type { Habitat, HabitatFormValues } from '../types/habitat.ts';
import { apiRequest } from './apiClient.ts';

/** Lists habitats owned by the authenticated user. */
export function fetchHabitats(signal?: AbortSignal): Promise<PaginatedResponse<Habitat>> {
  return apiRequest<PaginatedResponse<Habitat>>('/api/habitats', {
    signal,
    params: { page: 1, pageSize: 50 },
  });
}

/** Creates a new habitat for the authenticated user. */
export async function createHabitat(values: HabitatFormValues): Promise<Habitat> {
  const response = await apiRequest<{ data: Habitat }>('/api/habitats', {
    method: 'POST',
    body: values,
  });
  return response.data;
}

/** Updates an existing habitat owned by the authenticated user. */
export async function updateHabitat(id: string, values: HabitatFormValues): Promise<Habitat> {
  const response = await apiRequest<{ data: Habitat }>(`/api/habitats/${id}`, {
    method: 'PUT',
    body: values,
  });
  return response.data;
}

/** Deletes a user-owned habitat. */
export async function deleteHabitat(id: string): Promise<void> {
  await apiRequest<{ message: string }>(`/api/habitats/${id}`, {
    method: 'DELETE',
  });
}

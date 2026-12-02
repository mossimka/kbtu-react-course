import type {
  Adoption,
  AdoptionInput,
  AdoptionWithDetails,
  CompatibilityReport,
} from '../types/adoption.ts';
import type { PaginatedResponse } from '../types/api.ts';
import { apiRequest } from './apiClient.ts';

/** Lists adoptions owned by the authenticated user. */
export function fetchAdoptions(
  signal?: AbortSignal,
): Promise<PaginatedResponse<AdoptionWithDetails>> {
  return apiRequest<PaginatedResponse<AdoptionWithDetails>>('/api/adoptions', {
    signal,
    params: { page: 1, pageSize: 100 },
  });
}

/** Requests a server-side compatibility preview without saving. */
export function previewAdoption(
  input: AdoptionInput,
  signal?: AbortSignal,
): Promise<CompatibilityReport> {
  return apiRequest<CompatibilityReport>('/api/adoptions/preview', {
    method: 'POST',
    body: input,
    signal,
  });
}

/** Confirms and persists an adoption after server-side validation. */
export function adoptCreature(
  input: AdoptionInput,
): Promise<{ data: Adoption; report: CompatibilityReport }> {
  return apiRequest<{ data: Adoption; report: CompatibilityReport }>('/api/adoptions', {
    method: 'POST',
    body: input,
  });
}

/** Releases an adopted creature from its habitat. */
export async function releaseAdoption(adoptionId: string): Promise<void> {
  await apiRequest<{ message: string }>(`/api/adoptions/${adoptionId}`, {
    method: 'DELETE',
  });
}

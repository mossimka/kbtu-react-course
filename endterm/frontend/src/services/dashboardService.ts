import type { DashboardData } from '../types/dashboard.ts';
import { apiRequest } from './apiClient.ts';

/** Fetches server-computed user dashboard stats and adoption breakdowns. */
export async function fetchDashboard(signal?: AbortSignal): Promise<DashboardData> {
  const response = await apiRequest<{ data: DashboardData }>('/api/dashboard', { signal });
  return response.data;
}

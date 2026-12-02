import type { DashboardData } from '../types/dashboard.ts';
import { apiData } from './apiClient.ts';

/** Fetches server-computed user dashboard stats and adoption breakdowns. */
export function fetchDashboard(signal?: AbortSignal): Promise<DashboardData> {
  return apiData<DashboardData>('/api/dashboard', { signal });
}

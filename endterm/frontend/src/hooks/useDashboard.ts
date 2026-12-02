import { useQuery } from '@tanstack/react-query';
import { fetchDashboard } from '../services/dashboardService.ts';
import { queryKeys } from '../services/queryKeys.ts';

/** Fetches server-computed user dashboard stats and adoption breakdowns. */
export function useDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard.summary(),
    queryFn: ({ signal }) => fetchDashboard(signal),
  });
}

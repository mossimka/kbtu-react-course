import {
  findDashboardAggregates,
  type DashboardData,
} from '../repositories/dashboardRepository.js';

/** Returns server-computed dashboard statistics and adoption breakdowns for a user. */
export function getUserDashboard(userId: string): Promise<DashboardData> {
  return findDashboardAggregates(userId);
}

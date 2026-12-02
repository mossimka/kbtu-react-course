import { useQuery } from '@tanstack/react-query';
import { fetchAdoptions } from '../services/adoptionService.ts';
import { queryKeys } from '../services/queryKeys.ts';

/** Fetches the authenticated user's adoption list. */
export function useAdoptions() {
  return useQuery({
    queryKey: queryKeys.adoptions.list(),
    queryFn: ({ signal }) => fetchAdoptions(signal),
  });
}

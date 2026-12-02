import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchCreatureFacets, fetchCreatures } from '../services/creatureService.ts';
import { queryKeys } from '../services/queryKeys.ts';
import type { CreatureFilterParams } from '../types/creature.ts';

/** Fetches the paginated creatures catalog with previous-page retention and AbortSignal. */
export function useCreatures(filters: CreatureFilterParams) {
  return useQuery({
    queryKey: queryKeys.creatures.list(filters),
    queryFn: ({ signal }) => fetchCreatures(filters, signal),
    placeholderData: keepPreviousData,
  });
}

/** Fetches distinct filter options for creature search controls. */
export function useCreatureFacets() {
  return useQuery({
    queryKey: queryKeys.creatures.facets(),
    queryFn: ({ signal }) => fetchCreatureFacets(signal),
    staleTime: 5 * 60 * 1000,
  });
}

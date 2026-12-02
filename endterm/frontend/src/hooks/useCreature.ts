import { useQuery } from '@tanstack/react-query';
import { fetchCreatureById } from '../services/creatureService.ts';
import { queryKeys } from '../services/queryKeys.ts';

/** Fetches detailed data for a single creature by ID. */
export function useCreature(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.creatures.detail(id ?? ''),
    queryFn: ({ signal }) => {
      if (!id) {
        throw new Error('Creature ID is required');
      }
      return fetchCreatureById(id, signal);
    },
    enabled: Boolean(id),
    retry: false,
  });
}

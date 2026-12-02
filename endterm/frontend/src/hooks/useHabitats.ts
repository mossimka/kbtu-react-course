import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createHabitat,
  deleteHabitat,
  fetchHabitats,
  updateHabitat,
} from '../services/habitatService.ts';
import { queryKeys } from '../services/queryKeys.ts';
import type { HabitatFormValues } from '../types/habitat.ts';

/** Fetches habitats owned by the current authenticated user. */
export function useHabitats(enabled = true) {
  return useQuery({
    queryKey: queryKeys.habitats.list(),
    queryFn: ({ signal }) => fetchHabitats(signal),
    enabled,
  });
}

/** Provides create, update, and delete mutations for user habitats. */
export function useHabitatMutations() {
  const queryClient = useQueryClient();

  const invalidateRelated = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.habitats.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.adoptions.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
    ]);
  };

  const createMutation = useMutation({
    mutationFn: (values: HabitatFormValues) => createHabitat(values),
    onSuccess: invalidateRelated,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: HabitatFormValues }) =>
      updateHabitat(id, values),
    onSuccess: invalidateRelated,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteHabitat(id),
    onSuccess: invalidateRelated,
  });

  return { createMutation, updateMutation, deleteMutation };
}

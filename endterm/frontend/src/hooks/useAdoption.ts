import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adoptCreature, previewAdoption, releaseAdoption } from '../services/adoptionService.ts';
import { queryKeys } from '../services/queryKeys.ts';
import type { AdoptionInput } from '../types/adoption.ts';

/** Manages the compatibility preview plus adopt and release mutations. */
export function useAdoption(previewInput?: { creatureId?: string; habitatId?: string }) {
  const queryClient = useQueryClient();

  const previewQuery = useQuery({
    queryKey: queryKeys.adoptions.preview(
      previewInput?.creatureId ?? '',
      previewInput?.habitatId ?? '',
    ),
    queryFn: ({ signal }) => {
      if (!previewInput?.creatureId || !previewInput.habitatId) {
        throw new Error('Creature and habitat are required for preview');
      }
      return previewAdoption(
        { creatureId: previewInput.creatureId, habitatId: previewInput.habitatId },
        signal,
      );
    },
    enabled: Boolean(previewInput?.creatureId && previewInput?.habitatId),
    retry: false,
  });

  const invalidateAfterAdoptionChange = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.adoptions.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.habitats.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
    ]);
  };

  const adoptMutation = useMutation({
    mutationFn: (input: AdoptionInput) => adoptCreature(input),
    onSuccess: invalidateAfterAdoptionChange,
  });

  const releaseMutation = useMutation({
    mutationFn: (adoptionId: string) => releaseAdoption(adoptionId),
    onSuccess: invalidateAfterAdoptionChange,
  });

  return { previewQuery, adoptMutation, releaseMutation };
}

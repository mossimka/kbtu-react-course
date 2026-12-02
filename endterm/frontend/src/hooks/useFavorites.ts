import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { addFavorite, fetchFavorites, removeFavorite } from '../services/favoriteService.ts';
import { queryKeys } from '../services/queryKeys.ts';
import { toggleGuestFavorite } from '../store/guestFavoritesSlice.ts';
import { useAppDispatch, useAppSelector } from '../store/hooks.ts';
import type { Creature } from '../types/creature.ts';

/** Unified favorites hook: uses API persistence when signed in, Redux + storage for guests. */
export function useFavorites() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const isAuthenticated = useAppSelector((state) => state.auth.status === 'authenticated');
  const guestFavorites = useAppSelector((state) => state.guestFavorites.items);

  const favoritesQuery = useQuery({
    queryKey: queryKeys.favorites.list(),
    queryFn: ({ signal }) => fetchFavorites(signal),
    enabled: isAuthenticated,
  });

  const addMutation = useMutation({
    mutationFn: (creatureId: string) => addFavorite(creatureId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.favorites.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });

  const removeMutation = useMutation({
    mutationFn: (creatureId: string) => removeFavorite(creatureId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.favorites.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });

  const favorites = useMemo(
    () => (isAuthenticated ? (favoritesQuery.data?.data ?? []) : guestFavorites),
    [isAuthenticated, favoritesQuery.data?.data, guestFavorites],
  );

  const favoriteIds = useMemo(() => new Set(favorites.map((item) => item.id)), [favorites]);

  const isFavorite = useCallback(
    (creatureId: string) => favoriteIds.has(creatureId),
    [favoriteIds],
  );

  const toggleFavorite = useCallback(
    async (creature: Creature) => {
      if (!isAuthenticated) {
        dispatch(toggleGuestFavorite(creature));
        return;
      }

      if (favoriteIds.has(creature.id)) {
        await removeMutation.mutateAsync(creature.id);
      } else {
        await addMutation.mutateAsync(creature.id);
      }
    },
    [isAuthenticated, dispatch, favoriteIds, removeMutation, addMutation],
  );

  return {
    favorites,
    isAuthenticated,
    isLoading: isAuthenticated ? favoritesQuery.isLoading : false,
    isError: isAuthenticated ? favoritesQuery.isError : false,
    error: isAuthenticated ? favoritesQuery.error : null,
    isMutating: addMutation.isPending || removeMutation.isPending,
    isFavorite,
    toggleFavorite,
    refetch: favoritesQuery.refetch,
  };
}

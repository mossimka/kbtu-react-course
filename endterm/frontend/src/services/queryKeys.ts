import type { CreatureFilterParams } from '../types/creature.ts';

/** Factory for TanStack Query cache keys and targeted invalidation. */
export const queryKeys = {
  creatures: {
    all: ['creatures'] as const,
    list: (filters: CreatureFilterParams) => ['creatures', 'list', filters] as const,
    detail: (id: string) => ['creatures', 'detail', id] as const,
    facets: () => ['creatures', 'facets'] as const,
  },
  habitats: {
    all: ['habitats'] as const,
    list: () => ['habitats', 'list'] as const,
    detail: (id: string) => ['habitats', 'detail', id] as const,
  },
  favorites: {
    all: ['favorites'] as const,
    list: () => ['favorites', 'list'] as const,
  },
  adoptions: {
    all: ['adoptions'] as const,
    list: () => ['adoptions', 'list'] as const,
    preview: (creatureId: string, habitatId: string) =>
      ['adoptions', 'preview', creatureId, habitatId] as const,
  },
  dashboard: {
    all: ['dashboard'] as const,
    summary: () => ['dashboard', 'summary'] as const,
  },
};

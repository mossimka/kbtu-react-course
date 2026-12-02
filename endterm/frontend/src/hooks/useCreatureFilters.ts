import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import type {
  CreatureFilterParams,
  CreatureSize,
  CreatureSortBy,
  Diet,
  Environment,
  SortOrder,
  Temperament,
} from '../types/creature.ts';

const VALID_SORT_FIELDS = new Set<CreatureSortBy>([
  'name',
  'dangerLevel',
  'lifespanYears',
  'dailyFoodCost',
]);

function parseCsvList<T extends string>(raw: string | null): T[] | undefined {
  if (!raw) {
    return undefined;
  }
  const items = raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean) as T[];
  return items.length > 0 ? items : undefined;
}

function parseOptionalNumber(raw: string | null, min: number, max: number): number | undefined {
  if (!raw) {
    return undefined;
  }
  const num = Number(raw);
  if (!Number.isInteger(num) || num < min || num > max) {
    return undefined;
  }
  return num;
}

function parsePositiveInt(raw: string | null, fallback: number, max?: number): number {
  if (!raw) {
    return fallback;
  }
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 1) {
    return fallback;
  }
  return max ? Math.min(num, max) : num;
}

/** Reads and writes creature search, filter, sort, and pagination state via URL search params. */
export function useCreatureFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramsKey = searchParams.toString();

  const filters: CreatureFilterParams = useMemo(() => {
    const params = new URLSearchParams(paramsKey);
    const sortByRaw = params.get('sortBy') as CreatureSortBy | null;
    const orderRaw = params.get('order');

    return {
      q: params.get('q')?.trim() || undefined,
      planet: parseCsvList<string>(params.get('planet')),
      diet: parseCsvList<Diet>(params.get('diet')),
      temperament: parseCsvList<Temperament>(params.get('temperament')),
      size: parseCsvList<CreatureSize>(params.get('size')),
      preferredEnvironment: parseCsvList<Environment>(params.get('preferredEnvironment')),
      dangerMin: parseOptionalNumber(params.get('dangerMin'), 1, 10),
      dangerMax: parseOptionalNumber(params.get('dangerMax'), 1, 10),
      sortBy: sortByRaw && VALID_SORT_FIELDS.has(sortByRaw) ? sortByRaw : 'name',
      order: orderRaw === 'desc' ? ('desc' as SortOrder) : ('asc' as SortOrder),
      page: parsePositiveInt(params.get('page'), 1),
      pageSize: parsePositiveInt(params.get('pageSize'), 12, 60),
    };
  }, [paramsKey]);

  const updateFilters = useCallback(
    (patch: Partial<CreatureFilterParams>, options?: { resetPage?: boolean }) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);

          const assign = (key: string, value: string | number | string[] | undefined) => {
            if (
              value === undefined ||
              value === '' ||
              (Array.isArray(value) && value.length === 0)
            ) {
              next.delete(key);
            } else if (Array.isArray(value)) {
              next.set(key, value.join(','));
            } else {
              next.set(key, String(value));
            }
          };

          if ('q' in patch) assign('q', patch.q?.trim() || undefined);
          if ('planet' in patch) assign('planet', patch.planet);
          if ('diet' in patch) assign('diet', patch.diet);
          if ('temperament' in patch) assign('temperament', patch.temperament);
          if ('size' in patch) assign('size', patch.size);
          if ('preferredEnvironment' in patch) {
            assign('preferredEnvironment', patch.preferredEnvironment);
          }
          if ('dangerMin' in patch) {
            assign('dangerMin', patch.dangerMin === 1 ? undefined : patch.dangerMin);
          }
          if ('dangerMax' in patch) {
            assign('dangerMax', patch.dangerMax === 10 ? undefined : patch.dangerMax);
          }
          if ('sortBy' in patch) {
            assign('sortBy', patch.sortBy === 'name' ? undefined : patch.sortBy);
          }
          if ('order' in patch) {
            assign('order', patch.order === 'asc' ? undefined : patch.order);
          }
          if ('pageSize' in patch) {
            assign('pageSize', patch.pageSize === 12 ? undefined : patch.pageSize);
          }

          if (options?.resetPage !== false && !('page' in patch)) {
            next.delete('page');
          } else if ('page' in patch) {
            assign('page', patch.page === 1 ? undefined : patch.page);
          }

          return next;
        },
        { replace: false },
      );
    },
    [setSearchParams],
  );

  const resetFilters = useCallback(() => {
    setSearchParams({}, { replace: false });
  }, [setSearchParams]);

  return { filters, updateFilters, resetFilters };
}

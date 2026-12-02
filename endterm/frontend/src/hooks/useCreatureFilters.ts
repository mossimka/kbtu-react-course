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

const FILTER_DEFAULTS: Partial<CreatureFilterParams> = {
  dangerMin: 1,
  dangerMax: 10,
  sortBy: 'name',
  order: 'asc',
  pageSize: 12,
  page: 1,
};

function setOrDeleteParam(
  params: URLSearchParams,
  key: string,
  value: string | number | string[] | undefined,
) {
  if (value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) {
    params.delete(key);
  } else if (Array.isArray(value)) {
    params.set(key, value.join(','));
  } else {
    params.set(key, String(value));
  }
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

          for (const [key, rawValue] of Object.entries(patch) as Array<
            [keyof CreatureFilterParams, CreatureFilterParams[keyof CreatureFilterParams]]
          >) {
            if (key === 'page') {
              continue;
            }
            const normalized =
              key === 'q' && typeof rawValue === 'string' ? rawValue.trim() : rawValue;
            const value = normalized === FILTER_DEFAULTS[key] ? undefined : normalized;
            setOrDeleteParam(next, key, value);
          }

          if (options?.resetPage !== false && !('page' in patch)) {
            next.delete('page');
          } else if ('page' in patch) {
            setOrDeleteParam(next, 'page', patch.page === 1 ? undefined : patch.page);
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

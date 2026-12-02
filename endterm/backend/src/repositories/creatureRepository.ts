import { and, asc, count, desc, eq, gte, ilike, inArray, lte, or, type SQL } from 'drizzle-orm';
import { db } from '../db/client.js';
import {
  creatures,
  dietEnum,
  environmentEnum,
  sizeEnum,
  temperamentEnum,
  type Creature,
} from '../db/schema.js';
import type { CreatureQueryInput } from '../schemas/creatureSchemas.js';

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

export interface CreatureFacets {
  planets: string[];
  diets: readonly string[];
  temperaments: readonly string[];
  sizes: readonly string[];
  environments: readonly string[];
  dangerRange: { min: number; max: number };
}

const sortColumnMap = {
  name: creatures.name,
  dangerLevel: creatures.dangerLevel,
  lifespanYears: creatures.lifespanYears,
  dailyFoodCost: creatures.dailyFoodCost,
} as const;

function buildCreatureFilters(query: CreatureQueryInput): SQL | undefined {
  const conditions: SQL[] = [];

  if (query.q) {
    const pattern = `%${query.q}%`;
    const searchCondition = or(
      ilike(creatures.name, pattern),
      ilike(creatures.description, pattern),
    );
    if (searchCondition) {
      conditions.push(searchCondition);
    }
  }

  if (query.planet?.length) {
    conditions.push(inArray(creatures.planet, query.planet));
  }
  if (query.diet?.length) {
    conditions.push(inArray(creatures.diet, query.diet));
  }
  if (query.temperament?.length) {
    conditions.push(inArray(creatures.temperament, query.temperament));
  }
  if (query.size?.length) {
    conditions.push(inArray(creatures.size, query.size));
  }
  if (query.preferredEnvironment?.length) {
    conditions.push(inArray(creatures.preferredEnvironment, query.preferredEnvironment));
  }
  if (query.dangerMin !== undefined) {
    conditions.push(gte(creatures.dangerLevel, query.dangerMin));
  }
  if (query.dangerMax !== undefined) {
    conditions.push(lte(creatures.dangerLevel, query.dangerMax));
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

/** Queries creatures with SQL filtering, sorting, and pagination. */
export async function findCreatures(
  query: CreatureQueryInput,
): Promise<PaginatedResponse<Creature>> {
  const whereClause = buildCreatureFilters(query);
  const sortColumn = sortColumnMap[query.sortBy];
  const orderExpr = query.order === 'desc' ? desc(sortColumn) : asc(sortColumn);
  const offset = (query.page - 1) * query.pageSize;

  const [rows, totalRows] = await Promise.all([
    db
      .select()
      .from(creatures)
      .where(whereClause)
      .orderBy(orderExpr, asc(creatures.name))
      .limit(query.pageSize)
      .offset(offset),
    db.select({ total: count() }).from(creatures).where(whereClause),
  ]);

  const total = Number(totalRows[0]?.total ?? 0);
  const totalPages = total === 0 ? 0 : Math.ceil(total / query.pageSize);

  return {
    data: rows,
    meta: {
      total,
      page: query.page,
      pageSize: query.pageSize,
      totalPages,
    },
  };
}

/** Finds a single creature by UUID. */
export async function findCreatureById(id: string): Promise<Creature | null> {
  const [creature] = await db.select().from(creatures).where(eq(creatures.id, id)).limit(1);
  return creature ?? null;
}

/** Returns distinct filter facet values from the creatures catalog. */
export async function findCreatureFacets(): Promise<CreatureFacets> {
  const planetRows = await db
    .selectDistinct({ planet: creatures.planet })
    .from(creatures)
    .orderBy(asc(creatures.planet));

  return {
    planets: planetRows.map((row) => row.planet),
    diets: dietEnum.enumValues,
    temperaments: temperamentEnum.enumValues,
    sizes: sizeEnum.enumValues,
    environments: environmentEnum.enumValues,
    dangerRange: { min: 1, max: 10 },
  };
}

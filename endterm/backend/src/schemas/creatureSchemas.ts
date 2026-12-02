import { z } from 'zod';
import { dietEnum, environmentEnum, sizeEnum, temperamentEnum } from '../db/schema.js';

function parseCsvParam(value: unknown): string[] | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const raw = Array.isArray(value) ? value.join(',') : String(value);
  const items = raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length > 0 ? items : undefined;
}

function csvEnumSchema<const T extends readonly [string, ...string[]]>(values: T) {
  return z.preprocess(parseCsvParam, z.array(z.enum(values)).optional());
}

export const creatureQuerySchema = z
  .object({
    q: z.string().trim().max(100).optional(),
    planet: z.preprocess(parseCsvParam, z.array(z.string().min(1)).optional()),
    diet: csvEnumSchema(dietEnum.enumValues),
    temperament: csvEnumSchema(temperamentEnum.enumValues),
    size: csvEnumSchema(sizeEnum.enumValues),
    preferredEnvironment: csvEnumSchema(environmentEnum.enumValues),
    dangerMin: z.coerce.number().int().min(1).max(10).optional(),
    dangerMax: z.coerce.number().int().min(1).max(10).optional(),
    sortBy: z.enum(['name', 'dangerLevel', 'lifespanYears', 'dailyFoodCost']).default('name'),
    order: z.enum(['asc', 'desc']).default('asc'),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(60).default(12),
  })
  .refine(
    (data) =>
      data.dangerMin === undefined ||
      data.dangerMax === undefined ||
      data.dangerMin <= data.dangerMax,
    {
      path: ['dangerMin'],
      message: 'dangerMin cannot be greater than dangerMax',
    },
  );

export type CreatureQueryInput = z.infer<typeof creatureQuerySchema>;

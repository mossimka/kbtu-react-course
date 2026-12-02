import { z } from 'zod';
import { environmentEnum, sizeEnum } from '../db/schema.js';

export const createHabitatSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Habitat name must be at least 2 characters')
    .max(80, 'Habitat name must be at most 80 characters'),
  environment: z.enum(environmentEnum.enumValues),
  size: z.enum(sizeEnum.enumValues),
  capacity: z.coerce
    .number()
    .int('Capacity must be a whole number')
    .min(1, 'Capacity must be at least 1')
    .max(50, 'Capacity must be at most 50'),
  dailyBudget: z.coerce
    .number()
    .min(1, 'Daily budget must be at least 1')
    .max(10000, 'Daily budget must be at most 10000'),
  description: z
    .string()
    .trim()
    .min(4, 'Description must be at least 4 characters')
    .max(400, 'Description must be at most 400 characters'),
});

export const updateHabitatSchema = createHabitatSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

export const listPaginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(50),
});

export type CreateHabitatInput = z.infer<typeof createHabitatSchema>;
export type UpdateHabitatInput = z.infer<typeof updateHabitatSchema>;
export type ListPaginationInput = z.infer<typeof listPaginationSchema>;

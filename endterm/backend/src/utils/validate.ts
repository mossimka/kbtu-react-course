import { z, type ZodType } from 'zod';
import { AppError } from '../errors/AppError.js';

const uuidSchema = z.string().uuid();

/** Parses input against a Zod schema or throws a 400 AppError with field details. */
export function parseSchema<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (result.success) {
    return result.data;
  }

  const details = result.error.issues.map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }));

  throw new AppError(400, 'Validation failed', details);
}

/** Checks whether a route parameter is a valid UUID string. */
export function isValidUuid(value: string): boolean {
  return uuidSchema.safeParse(value).success;
}

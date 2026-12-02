import { sql } from 'drizzle-orm';
import { Router } from 'express';
import { db } from '../db/client.js';
import { AppError } from '../errors/AppError.js';

export const healthRouter = Router();

healthRouter.get('/', async (_req, res) => {
  try {
    await db.execute(sql`select 1`);
    res.json({ status: 'ok', database: 'up', timestamp: new Date().toISOString() });
  } catch {
    throw new AppError(503, 'Database is unavailable');
  }
});

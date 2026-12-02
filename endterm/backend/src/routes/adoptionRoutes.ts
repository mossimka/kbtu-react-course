import { Router } from 'express';
import { getAuthUser, requireAuth } from '../middleware/authMiddleware.js';
import { adoptionInputSchema } from '../schemas/adoptionSchemas.js';
import { listPaginationSchema } from '../schemas/habitatSchemas.js';
import {
  adoptCreature,
  listUserAdoptions,
  previewAdoption,
  releaseAdoption,
} from '../services/adoptionService.js';
import { parseSchema } from '../utils/validate.js';

export const adoptionRouter = Router();

adoptionRouter.use(requireAuth);

adoptionRouter.get('/', async (req, res) => {
  const { id: userId } = getAuthUser(req);
  const { page, pageSize } = parseSchema(listPaginationSchema, req.query);
  const result = await listUserAdoptions(userId, page, pageSize);
  res.json(result);
});

adoptionRouter.post('/preview', async (req, res) => {
  const { id: userId } = getAuthUser(req);
  const input = parseSchema(adoptionInputSchema, req.body);
  const report = await previewAdoption(userId, input);
  res.json(report);
});

adoptionRouter.post('/', async (req, res) => {
  const { id: userId } = getAuthUser(req);
  const input = parseSchema(adoptionInputSchema, req.body);
  const result = await adoptCreature(userId, input);
  res.status(201).json(result);
});

adoptionRouter.delete('/:id', async (req, res) => {
  const { id: userId } = getAuthUser(req);
  await releaseAdoption(userId, req.params.id);
  res.json({ message: 'Creature released' });
});

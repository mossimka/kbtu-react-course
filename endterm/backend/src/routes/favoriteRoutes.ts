import { Router } from 'express';
import { getAuthUser, requireAuth } from '../middleware/authMiddleware.js';
import { favoriteBodySchema } from '../schemas/favoriteSchemas.js';
import { listPaginationSchema } from '../schemas/habitatSchemas.js';
import {
  addUserFavorite,
  listUserFavorites,
  removeUserFavorite,
} from '../services/favoriteService.js';
import { parseSchema } from '../utils/validate.js';

export const favoriteRouter = Router();

favoriteRouter.use(requireAuth);

favoriteRouter.get('/', async (req, res) => {
  const { id: userId } = getAuthUser(req);
  const { page, pageSize } = parseSchema(listPaginationSchema, req.query);
  const result = await listUserFavorites(userId, page, pageSize);
  res.json(result);
});

favoriteRouter.post('/', async (req, res) => {
  const { id: userId } = getAuthUser(req);
  const { creatureId } = parseSchema(favoriteBodySchema, req.body);
  const creature = await addUserFavorite(userId, creatureId);
  res.status(201).json({ data: creature });
});

favoriteRouter.delete('/', async (req, res) => {
  const { id: userId } = getAuthUser(req);
  const { creatureId } = parseSchema(favoriteBodySchema, req.body);
  await removeUserFavorite(userId, creatureId);
  res.json({ message: 'Favorite removed' });
});

favoriteRouter.delete('/:creatureId', async (req, res) => {
  const { id: userId } = getAuthUser(req);
  await removeUserFavorite(userId, req.params.creatureId);
  res.json({ message: 'Favorite removed' });
});

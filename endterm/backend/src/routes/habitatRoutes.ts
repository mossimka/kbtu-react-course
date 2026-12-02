import { Router } from 'express';
import { getAuthUser, requireAuth } from '../middleware/authMiddleware.js';
import {
  createHabitatSchema,
  listPaginationSchema,
  updateHabitatSchema,
} from '../schemas/habitatSchemas.js';
import {
  createUserHabitat,
  deleteUserHabitat,
  getUserHabitatById,
  listUserHabitats,
  updateUserHabitat,
} from '../services/habitatService.js';
import { parseSchema } from '../utils/validate.js';

export const habitatRouter = Router();

habitatRouter.use(requireAuth);

habitatRouter.get('/', async (req, res) => {
  const { id: userId } = getAuthUser(req);
  const { page, pageSize } = parseSchema(listPaginationSchema, req.query);
  const result = await listUserHabitats(userId, page, pageSize);
  res.json(result);
});

habitatRouter.post('/', async (req, res) => {
  const { id: userId } = getAuthUser(req);
  const input = parseSchema(createHabitatSchema, req.body);
  const habitat = await createUserHabitat(userId, input);
  res.status(201).json({ data: habitat });
});

habitatRouter.get('/:id', async (req, res) => {
  const { id: userId } = getAuthUser(req);
  const habitat = await getUserHabitatById(req.params.id, userId);
  res.json({ data: habitat });
});

habitatRouter.put('/:id', async (req, res) => {
  const { id: userId } = getAuthUser(req);
  const input = parseSchema(updateHabitatSchema, req.body);
  const habitat = await updateUserHabitat(req.params.id, userId, input);
  res.json({ data: habitat });
});

habitatRouter.delete('/:id', async (req, res) => {
  const { id: userId } = getAuthUser(req);
  await deleteUserHabitat(req.params.id, userId);
  res.json({ message: 'Habitat deleted' });
});

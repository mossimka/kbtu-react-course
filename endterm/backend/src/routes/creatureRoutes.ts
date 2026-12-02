import { Router } from 'express';
import { creatureQuerySchema } from '../schemas/creatureSchemas.js';
import { getCreatureById, getCreatureFacets, listCreatures } from '../services/creatureService.js';
import { parseSchema } from '../utils/validate.js';

export const creatureRouter = Router();

creatureRouter.get('/', async (req, res) => {
  const query = parseSchema(creatureQuerySchema, req.query);
  const result = await listCreatures(query);
  res.json(result);
});

creatureRouter.get('/facets', async (_req, res) => {
  const facets = await getCreatureFacets();
  res.json(facets);
});

creatureRouter.get('/:id', async (req, res) => {
  const creature = await getCreatureById(req.params.id);
  res.json({ data: creature });
});

import { Router } from 'express';
import { getAuthUser, requireAuth } from '../middleware/authMiddleware.js';
import { getUserDashboard } from '../services/dashboardService.js';

export const dashboardRouter = Router();

dashboardRouter.use(requireAuth);

dashboardRouter.get('/', async (req, res) => {
  const { id: userId } = getAuthUser(req);
  const data = await getUserDashboard(userId);
  res.json({ data });
});

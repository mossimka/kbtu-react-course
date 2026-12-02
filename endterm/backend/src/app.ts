import cors from 'cors';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { verifyRequestOrigin } from './middleware/originGuard.js';
import { adoptionRouter } from './routes/adoptionRoutes.js';
import { authRouter } from './routes/authRoutes.js';
import { creatureRouter } from './routes/creatureRoutes.js';
import { dashboardRouter } from './routes/dashboardRoutes.js';
import { favoriteRouter } from './routes/favoriteRoutes.js';
import { habitatRouter } from './routes/habitatRoutes.js';
import { healthRouter } from './routes/healthRoutes.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      credentials: true,
      origin: env.CORS_ORIGIN.split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    }),
  );
  app.use(cookieParser());
  app.use(express.json());
  app.use(verifyRequestOrigin);

  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/creatures', creatureRouter);
  app.use('/api/habitats', habitatRouter);
  app.use('/api/favorites', favoriteRouter);
  app.use('/api/adoptions', adoptionRouter);
  app.use('/api/dashboard', dashboardRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

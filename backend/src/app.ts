import cors from 'cors';
import express, { type Express } from 'express';
import { errorHandler, notFoundHandler } from './presentation/middleware/errorHandler';

/**
 * Composition root for the Express application.
 */
export function createApp(): Express {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

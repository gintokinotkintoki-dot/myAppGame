import express from 'express';
import cors from 'cors';
import { apiRouter } from './routes';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'wings-backend' });
  });

  app.use('/api/v1', apiRouter);

  return app;
}
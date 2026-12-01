import express from 'express';
import { errorHandler } from '../shared/infra/http/error-handler';
import { Container } from './container';

export function createApp(container: Container) {
  const app = express();
  app.use(express.json());
  app.use(container.legacyRouter);
  app.use(errorHandler);
  return app;
}

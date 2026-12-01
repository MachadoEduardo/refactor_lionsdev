import express from 'express';
import { errorHandler } from '../shared/infra/http/error-handler';
import { createProductRouter } from '../modules/products/infra/http/product-router';
import { Container } from './container';

export function createApp(container: Container) {
  const app = express();
  app.use(express.json());
  app.use(createProductRouter(container.productController));
  app.use(container.legacyRouter);
  app.use(errorHandler);
  return app;
}

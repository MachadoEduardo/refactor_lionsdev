import { Router } from 'express';
import { ProductController } from './product-controller';

export function createProductRouter(controller: ProductController): Router {
  const router = Router();
  router.post('/products', controller.register);
  router.get('/products', controller.list);
  router.patch('/products/:id/stock', controller.adjustStock);
  return router;
}

import { Router } from 'express';
import { OrderController } from './order-controller';

export function createOrderRouter(controller: OrderController): Router {
  const router = Router();
  router.post('/orders', controller.place);
  router.get('/orders', controller.list);
  router.get('/orders/:id', controller.findById);
  router.patch('/orders/:id/ship', controller.ship);
  router.patch('/orders/:id/cancel', controller.cancel);
  router.get('/customers/:id/orders', controller.listByCustomer);
  return router;
}

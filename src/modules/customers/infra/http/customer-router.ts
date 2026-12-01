import { Router } from 'express';
import { CustomerController } from './customer-controller';

export function createCustomerRouter(controller: CustomerController): Router {
  const router = Router();
  router.post('/customers', controller.register);
  router.get('/customers/:id', controller.findById);
  router.put('/customers/:id', controller.update);
  return router;
}

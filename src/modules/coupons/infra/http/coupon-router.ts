import { Router } from 'express';
import { CouponController } from './coupon-controller';

export function createCouponRouter(controller: CouponController): Router {
  const router = Router();
  router.post('/coupons', controller.register);
  return router;
}

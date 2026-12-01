import express from 'express';
import { errorHandler } from '../shared/infra/http/error-handler';
import { createProductRouter } from '../modules/products/infra/http/product-router';
import { createCustomerRouter } from '../modules/customers/infra/http/customer-router';
import { createOrderRouter } from '../modules/orders/infra/http/order-router';
import { createCouponRouter } from '../modules/coupons/infra/http/coupon-router';
import { createReportRouter } from '../modules/reports/infra/http/report-router';
import { Container } from './container';

export function createApp(container: Container) {
  const app = express();
  app.use(express.json());
  app.use(createProductRouter(container.productController));
  app.use(createCustomerRouter(container.customerController));
  app.use(createOrderRouter(container.orderController));
  app.use(createCouponRouter(container.couponController));
  app.use(createReportRouter(container.reportController));
  app.use(errorHandler);
  return app;
}

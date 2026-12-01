import { Db } from 'mongodb';
import { Clock } from '../shared/application/clock';
import { EmailSender } from '../shared/application/email-sender';
import { SystemClock } from '../shared/infra/clock/system-clock';
import { ConsoleEmailSender } from '../shared/infra/email/console-email-sender';
import { AdjustProductStock } from '../modules/products/application/adjust-product-stock';
import { ListProducts } from '../modules/products/application/list-products';
import { RegisterProduct } from '../modules/products/application/register-product';
import { MongoProductRepository } from '../modules/products/infra/database/mongo-product-repository';
import { ProductController } from '../modules/products/infra/http/product-controller';
import { GetCustomer } from '../modules/customers/application/get-customer';
import { RegisterCustomer } from '../modules/customers/application/register-customer';
import { UpdateCustomer } from '../modules/customers/application/update-customer';
import { MongoCustomerRepository } from '../modules/customers/infra/database/mongo-customer-repository';
import { CustomerController } from '../modules/customers/infra/http/customer-controller';
import { RegisterCoupon } from '../modules/coupons/application/register-coupon';
import { MongoCouponRepository } from '../modules/coupons/infra/database/mongo-coupon-repository';
import { CouponController } from '../modules/coupons/infra/http/coupon-controller';
import { CancelOrder } from '../modules/orders/application/cancel-order';
import { GetOrder } from '../modules/orders/application/get-order';
import { ListCustomerOrders } from '../modules/orders/application/list-customer-orders';
import { ListOrders } from '../modules/orders/application/list-orders';
import { PlaceOrder } from '../modules/orders/application/place-order';
import { ShipOrder } from '../modules/orders/application/ship-order';
import { MongoOrderRepository } from '../modules/orders/infra/database/mongo-order-repository';
import { OrderController } from '../modules/orders/infra/http/order-controller';
import { GetRevenueReport } from '../modules/reports/application/get-revenue-report';
import { ReportController } from '../modules/reports/infra/http/report-controller';

export interface ContainerOverrides {
  emailSender?: EmailSender;
  clock?: Clock;
}

export function buildContainer(database: Db, overrides: ContainerOverrides = {}) {
  const emailSender = overrides.emailSender ?? new ConsoleEmailSender();
  const clock = overrides.clock ?? new SystemClock();

  const productRepository = new MongoProductRepository(database);
  const customerRepository = new MongoCustomerRepository(database);
  const orderRepository = new MongoOrderRepository(database);
  const couponRepository = new MongoCouponRepository(database);

  const productController = new ProductController(
    new RegisterProduct(productRepository, clock),
    new ListProducts(productRepository),
    new AdjustProductStock(productRepository),
  );

  const customerController = new CustomerController(
    new RegisterCustomer(customerRepository, clock),
    new GetCustomer(customerRepository),
    new UpdateCustomer(customerRepository),
  );

  const orderController = new OrderController(
    new PlaceOrder(orderRepository, customerRepository, productRepository, couponRepository, emailSender, clock),
    new ListOrders(orderRepository),
    new GetOrder(orderRepository),
    new ShipOrder(orderRepository, customerRepository, emailSender, clock),
    new CancelOrder(orderRepository, productRepository, customerRepository, emailSender, clock),
    new ListCustomerOrders(orderRepository, customerRepository),
  );

  return {
    productController,
    customerController,
    orderController,
    couponController: new CouponController(new RegisterCoupon(couponRepository, clock)),
    reportController: new ReportController(new GetRevenueReport(orderRepository)),
  };
}

export type Container = ReturnType<typeof buildContainer>;

import { Db } from 'mongodb';
import { Clock } from '../shared/application/clock';
import { EmailSender } from '../shared/application/email-sender';
import { SystemClock } from '../shared/infra/clock/system-clock';
import { ConsoleEmailSender } from '../shared/infra/email/console-email-sender';
import { createLegacyRouter } from '../legacy/legacy-router';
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

export interface ContainerOverrides {
  emailSender?: EmailSender;
  clock?: Clock;
}

export function buildContainer(database: Db, overrides: ContainerOverrides = {}) {
  const emailSender = overrides.emailSender ?? new ConsoleEmailSender();
  const clock = overrides.clock ?? new SystemClock();

  const productRepository = new MongoProductRepository(database);
  const customerRepository = new MongoCustomerRepository(database);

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

  return {
    productController,
    customerController,
    legacyRouter: createLegacyRouter(database, emailSender),
  };
}

export type Container = ReturnType<typeof buildContainer>;

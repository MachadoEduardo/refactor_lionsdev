import { Db } from 'mongodb';
import { Coupon } from '../modules/coupons/domain/coupon';
import { MongoCouponRepository } from '../modules/coupons/infra/database/mongo-coupon-repository';
import { Customer } from '../modules/customers/domain/customer';
import { MongoCustomerRepository } from '../modules/customers/infra/database/mongo-customer-repository';
import { Product } from '../modules/products/domain/product';
import { MongoProductRepository } from '../modules/products/infra/database/mongo-product-repository';
import { createMongoConnection } from '../shared/infra/database/mongo-connection';
import { config } from './config';

const sampleProducts = [
  { name: 'Camiseta Lions', price: 79.9, stock: 50 },
  { name: 'Caneca Dev', price: 39.9, stock: 30 },
  { name: 'Moletom Code Hero', price: 189.9, stock: 10 },
  { name: 'Adesivos (kit)', price: 14.9, stock: 200 },
];

const sampleCustomers = [
  { name: 'Ana Souza', email: 'ana@example.com', vip: false },
  { name: 'Bruno Lima', email: 'bruno@example.com', vip: true },
];

const sampleCoupons = [
  { code: 'LIONS10', discountPercentage: 10 },
  { code: 'BLACKFRIDAY', discountPercentage: 30 },
];

function oneYearFromNow(): Date {
  const date = new Date();
  date.setFullYear(date.getFullYear() + 1);
  return date;
}

async function clearCollections(database: Db) {
  const collectionNames = ['products', 'customers', 'orders', 'coupons'];
  await Promise.all(collectionNames.map((name) => database.collection(name).deleteMany({})));
}

async function seedProducts(database: Db) {
  const productRepository = new MongoProductRepository(database);
  const products = sampleProducts.map((sample) =>
    Product.create({ ...sample, id: productRepository.nextId(), createdAt: new Date() }),
  );
  await productRepository.saveAll(products);
  console.log('Produtos criados:');
  console.table(products.map((product) => ({ id: product.id, nome: product.name })));
}

async function seedCustomers(database: Db) {
  const customerRepository = new MongoCustomerRepository(database);
  const customers = sampleCustomers.map((sample) =>
    Customer.create({ ...sample, id: customerRepository.nextId(), createdAt: new Date() }),
  );
  await Promise.all(customers.map((customer) => customerRepository.save(customer)));
  console.log('Clientes criados:');
  console.table(customers.map((customer) => ({ id: customer.id, nome: customer.name, vip: customer.isVip })));
}

async function seedCoupons(database: Db) {
  const couponRepository = new MongoCouponRepository(database);
  const coupons = sampleCoupons.map((sample) =>
    Coupon.create({ ...sample, id: couponRepository.nextId(), expiresAt: oneYearFromNow(), createdAt: new Date() }),
  );
  await Promise.all(coupons.map((coupon) => couponRepository.save(coupon)));
  console.log('Cupons criados:');
  console.table(coupons.map((coupon) => ({ codigo: coupon.code, desconto: `${coupon.discountPercentage}%` })));
}

async function seed() {
  const { client, database } = createMongoConnection(config.mongoUrl, config.databaseName);
  try {
    await clearCollections(database);
    await seedProducts(database);
    await seedCustomers(database);
    await seedCoupons(database);
  } finally {
    await client.close();
  }
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});

import { Coupon } from '../../../../src/modules/coupons/domain/coupon';
import { Customer } from '../../../../src/modules/customers/domain/customer';
import { PlaceOrder } from '../../../../src/modules/orders/application/place-order';
import { Product } from '../../../../src/modules/products/domain/product';
import { FixedClock } from '../../doubles/fixed-clock';
import { InMemoryCouponRepository } from '../../doubles/in-memory-coupon-repository';
import { InMemoryCustomerRepository } from '../../doubles/in-memory-customer-repository';
import { InMemoryOrderRepository } from '../../doubles/in-memory-order-repository';
import { InMemoryProductRepository } from '../../doubles/in-memory-product-repository';
import { SpyEmailSender } from '../../doubles/spy-email-sender';

export function createOrderTestContext() {
  const orderRepository = new InMemoryOrderRepository();
  const customerRepository = new InMemoryCustomerRepository();
  const productRepository = new InMemoryProductRepository();
  const couponRepository = new InMemoryCouponRepository();
  const emailSender = new SpyEmailSender();
  const clock = new FixedClock();

  const placeOrder = new PlaceOrder(
    orderRepository,
    customerRepository,
    productRepository,
    couponRepository,
    emailSender,
    clock,
  );

  async function givenCustomer({ vip = false } = {}) {
    const id = customerRepository.nextId();
    const customer = Customer.create({
      id,
      name: 'Ana Souza',
      email: `${id}@example.com`,
      vip,
      createdAt: clock.now(),
    });
    await customerRepository.save(customer);
    return customer;
  }

  async function givenProduct({ price = 40, stock = 10 } = {}) {
    const product = Product.create({
      id: productRepository.nextId(),
      name: 'Caneca Dev',
      price,
      stock,
      createdAt: clock.now(),
    });
    await productRepository.save(product);
    return product;
  }

  async function givenCoupon(code: string, discountPercentage: number, expiresAt = new Date('2099-12-31T23:59:59Z')) {
    const coupon = Coupon.create({
      id: couponRepository.nextId(),
      code,
      discountPercentage,
      expiresAt,
      createdAt: clock.now(),
    });
    await couponRepository.save(coupon);
    return coupon;
  }

  return {
    orderRepository,
    customerRepository,
    productRepository,
    couponRepository,
    emailSender,
    clock,
    placeOrder,
    givenCustomer,
    givenProduct,
    givenCoupon,
  };
}

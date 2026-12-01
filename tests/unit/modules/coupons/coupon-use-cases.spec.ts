import { RegisterCoupon } from '../../../../src/modules/coupons/application/register-coupon';
import { ConflictError } from '../../../../src/shared/application/application-errors';
import { DomainError } from '../../../../src/shared/domain/domain-error';
import { FixedClock } from '../../doubles/fixed-clock';
import { InMemoryCouponRepository } from '../../doubles/in-memory-coupon-repository';
import { createOrderTestContext } from '../orders/order-test-context';

describe('RegisterCoupon', () => {
  let couponRepository: InMemoryCouponRepository;
  let registerCoupon: RegisterCoupon;

  beforeEach(() => {
    couponRepository = new InMemoryCouponRepository();
    registerCoupon = new RegisterCoupon(couponRepository, new FixedClock());
  });

  it('saves the new coupon', async () => {
    const coupon = await registerCoupon.execute({
      code: 'natal25',
      discountPercentage: 25,
      expiresAt: '2026-12-25T23:59:59Z',
    });

    expect(await couponRepository.findByCode('NATAL25')).toBe(coupon);
    expect(coupon.expiresAt).toEqual(new Date('2026-12-25T23:59:59Z'));
  });

  it('does not accept two coupons with the same code', async () => {
    await registerCoupon.execute({ code: 'NATAL25', discountPercentage: 25, expiresAt: '2026-12-25' });

    await expect(
      registerCoupon.execute({ code: 'natal25', discountPercentage: 10, expiresAt: '2026-12-25' }),
    ).rejects.toThrow(ConflictError);
  });

  it('rejects an invalid expiration date', async () => {
    await expect(
      registerCoupon.execute({ code: 'NATAL25', discountPercentage: 25, expiresAt: 'amanhã' }),
    ).rejects.toThrow(DomainError);
  });
});

describe('Applying a coupon when placing an order', () => {
  let context: ReturnType<typeof createOrderTestContext>;

  beforeEach(() => {
    context = createOrderTestContext();
  });

  async function placeOrderWithCoupon(customerId: string, productId: string, coupon: string) {
    return context.placeOrder.execute({ customerId, items: [{ productId, quantity: 1 }], coupon });
  }

  it('applies a coupon within its validity ignoring the code case', async () => {
    const customer = await context.givenCustomer();
    const product = await context.givenProduct({ price: 100 });
    await context.givenCoupon('NATAL25', 25, new Date('2026-12-25T23:59:59Z'));
    context.clock.travelTo(new Date('2026-12-25T23:59:59Z'));

    const order = await placeOrderWithCoupon(customer.id, product.id, 'natal25');

    expect(order.total).toBe(75);
    expect(order.couponCode).toBe('NATAL25');
  });

  it('rejects an expired coupon without touching the stock', async () => {
    const customer = await context.givenCustomer();
    const product = await context.givenProduct({ price: 100, stock: 5 });
    await context.givenCoupon('NATAL25', 25, new Date('2026-12-25T23:59:59Z'));
    context.clock.travelTo(new Date('2026-12-26T00:00:00Z'));

    await expect(placeOrderWithCoupon(customer.id, product.id, 'NATAL25')).rejects.toThrow('Cupom fora da validade');
    expect((await context.productRepository.findById(product.id))?.stock).toBe(5);
  });

  it('lets each customer use the same coupon only once', async () => {
    const customer = await context.givenCustomer();
    const product = await context.givenProduct();
    await context.givenCoupon('LIONS10', 10);
    await placeOrderWithCoupon(customer.id, product.id, 'LIONS10');

    await expect(placeOrderWithCoupon(customer.id, product.id, 'LIONS10')).rejects.toThrow(
      'Este cliente já utilizou este cupom',
    );
  });

  it('lets different customers use the same coupon', async () => {
    const ana = await context.givenCustomer();
    const bruno = await context.givenCustomer();
    const product = await context.givenProduct();
    await context.givenCoupon('LIONS10', 10);
    await placeOrderWithCoupon(ana.id, product.id, 'LIONS10');

    await expect(placeOrderWithCoupon(bruno.id, product.id, 'LIONS10')).resolves.toBeDefined();
  });
});

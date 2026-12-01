import { api, createCoupon, createCustomer, createOrder, createProduct } from './helpers/api-fixtures';
import { clearDatabase, closeDatabase } from './helpers/test-database';

describe('Coupons API', () => {
  beforeEach(clearDatabase);
  afterAll(closeDatabase);

  describe('POST /coupons', () => {
    it('registers a coupon with code, discount percentage and expiration date', async () => {
      const response = await api()
        .post('/coupons')
        .send({ code: 'natal25', discountPercentage: 25, expiresAt: '2026-12-25T23:59:59.000Z' });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        id: expect.any(String),
        code: 'NATAL25',
        discountPercentage: 25,
        expiresAt: '2026-12-25T23:59:59.000Z',
      });
    });

    it('rejects a duplicated code', async () => {
      await createCoupon({ code: 'NATAL25' });

      const response = await api()
        .post('/coupons')
        .send({ code: 'natal25', discountPercentage: 10, expiresAt: '2099-12-31T23:59:59.000Z' });

      expect(response.status).toBe(409);
    });

    it.each([
      { discountPercentage: 10, expiresAt: '2099-12-31' },
      { code: 'NATAL25', discountPercentage: 0, expiresAt: '2099-12-31' },
      { code: 'NATAL25', discountPercentage: 101, expiresAt: '2099-12-31' },
      { code: 'NATAL25', discountPercentage: 10, expiresAt: 'amanhã' },
    ])('rejects the invalid coupon %p', async (body) => {
      const response = await api().post('/coupons').send(body);

      expect(response.status).toBe(400);
    });
  });

  describe('applying a coupon to an order', () => {
    async function givenCustomerAndProduct() {
      const customer = await createCustomer();
      const product = await createProduct({ price: 100 });
      return { customer, product };
    }

    it('applies a registered coupon within its validity', async () => {
      await createCoupon({ code: 'NATAL25', discountPercentage: 25 });
      const { customer, product } = await givenCustomerAndProduct();

      const response = await createOrder({
        customerId: customer.id,
        items: [{ productId: product.id, quantity: 1 }],
        coupon: 'natal25',
      });

      expect(response.status).toBe(201);
      expect(response.body.total).toBe(75);
    });

    it('rejects an expired coupon', async () => {
      await createCoupon({ code: 'NATAL24', expiresAt: '2024-12-25T23:59:59.000Z' });
      const { customer, product } = await givenCustomerAndProduct();

      const response = await createOrder({
        customerId: customer.id,
        items: [{ productId: product.id, quantity: 1 }],
        coupon: 'NATAL24',
      });

      expect(response.status).toBe(400);
    });

    it('lets each customer use the same coupon only once', async () => {
      await createCoupon({ code: 'LIONS10' });
      const { customer, product } = await givenCustomerAndProduct();
      const order = { customerId: customer.id, items: [{ productId: product.id, quantity: 1 }], coupon: 'LIONS10' };
      await createOrder(order);

      const response = await createOrder(order);

      expect(response.status).toBe(400);
    });

    it('lets different customers use the same coupon', async () => {
      await createCoupon({ code: 'LIONS10' });
      const { customer, product } = await givenCustomerAndProduct();
      const otherCustomer = await createCustomer({ email: 'bruno@example.com' });
      await createOrder({ customerId: customer.id, items: [{ productId: product.id, quantity: 1 }], coupon: 'LIONS10' });

      const response = await createOrder({
        customerId: otherCustomer.id,
        items: [{ productId: product.id, quantity: 1 }],
        coupon: 'LIONS10',
      });

      expect(response.status).toBe(201);
    });
  });
});

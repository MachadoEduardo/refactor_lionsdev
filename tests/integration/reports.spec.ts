import { api, createCoupon, createCustomer, createOrder, createProduct } from './helpers/api-fixtures';
import { clearDatabase, closeDatabase } from './helpers/test-database';

describe('Reports API', () => {
  beforeEach(clearDatabase);
  afterAll(closeDatabase);

  describe('GET /reports/revenue', () => {
    it('returns zero when there are no orders', async () => {
      const response = await api().get('/reports/revenue');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ orders: 0, revenue: 0 });
    });

    it('counts the orders and sums their revenue', async () => {
      const customer = await createCustomer();
      const product = await createProduct({ price: 39.9 });
      await createOrder({ customerId: customer.id, items: [{ productId: product.id, quantity: 1 }] });
      await createOrder({ customerId: customer.id, items: [{ productId: product.id, quantity: 2 }] });

      const response = await api().get('/reports/revenue');

      expect(response.body).toEqual({ orders: 2, revenue: 119.7 });
    });

    it('ignores canceled orders', async () => {
      const customer = await createCustomer();
      const product = await createProduct({ price: 50 });
      await createOrder({ customerId: customer.id, items: [{ productId: product.id, quantity: 1 }] });
      const canceled = await createOrder({ customerId: customer.id, items: [{ productId: product.id, quantity: 2 }] });
      await api().patch(`/orders/${canceled.body.id}/cancel`);

      const response = await api().get('/reports/revenue');

      expect(response.body).toEqual({ orders: 1, revenue: 50 });
    });

    it('sums the order totals with every discount applied', async () => {
      await createCoupon({ code: 'BLACKFRIDAY', discountPercentage: 30 });
      const vipCustomer = await createCustomer({ vip: true });
      const product = await createProduct({ price: 100 });
      await createOrder({
        customerId: vipCustomer.id,
        items: [{ productId: product.id, quantity: 1 }],
        coupon: 'BLACKFRIDAY',
      });

      const response = await api().get('/reports/revenue');

      expect(response.body).toEqual({ orders: 1, revenue: 66.5 });
    });
  });
});

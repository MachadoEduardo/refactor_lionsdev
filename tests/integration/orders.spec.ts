import { api, createCoupon, createCustomer, createOrder, createProduct } from './helpers/api-fixtures';
import { clearDatabase, closeDatabase } from './helpers/test-database';

const unknownId = '000000000000000000000000';

describe('Orders API', () => {
  beforeEach(clearDatabase);
  afterAll(closeDatabase);

  describe('POST /orders', () => {
    it('creates a pending order and reduces the product stock', async () => {
      const customer = await createCustomer();
      const product = await createProduct({ price: 40, stock: 10 });

      const response = await createOrder({
        customerId: customer.id,
        items: [{ productId: product.id, quantity: 3 }],
      });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({ id: expect.any(String), total: 120, status: 1 });
      const products = await api().get('/products');
      expect(products.body[0].stock).toBe(7);
    });

    it.each([
      ['LIONS10', 90],
      ['BLACKFRIDAY', 70],
    ])('applies the coupon %s', async (coupon, expectedTotal) => {
      await createCoupon({ code: 'LIONS10', discountPercentage: 10 });
      await createCoupon({ code: 'BLACKFRIDAY', discountPercentage: 30 });
      const customer = await createCustomer();
      const product = await createProduct({ price: 100 });

      const response = await createOrder({
        customerId: customer.id,
        items: [{ productId: product.id, quantity: 1 }],
        coupon,
      });

      expect(response.body.total).toBe(expectedTotal);
    });

    it('gives VIP customers 5% more after the coupon', async () => {
      await createCoupon({ code: 'LIONS10', discountPercentage: 10 });
      const customer = await createCustomer({ vip: true });
      const product = await createProduct({ price: 100 });

      const response = await createOrder({
        customerId: customer.id,
        items: [{ productId: product.id, quantity: 1 }],
        coupon: 'LIONS10',
      });

      expect(response.body.total).toBe(85.5);
    });

    it('rounds the total to cents', async () => {
      const customer = await createCustomer({ vip: true });
      const product = await createProduct({ price: 79.9 });

      const response = await createOrder({
        customerId: customer.id,
        items: [{ productId: product.id, quantity: 1 }],
      });

      expect(response.body.total).toBe(75.91);
    });

    it('rejects an unknown coupon', async () => {
      const customer = await createCustomer();
      const product = await createProduct();

      const response = await createOrder({
        customerId: customer.id,
        items: [{ productId: product.id, quantity: 1 }],
        coupon: 'NOPE',
      });

      expect(response.status).toBe(400);
    });

    it('rejects an order without customer', async () => {
      const product = await createProduct();

      const response = await createOrder({ items: [{ productId: product.id, quantity: 1 }] });

      expect(response.status).toBe(400);
    });

    it.each([undefined, []])('rejects an order without items: %p', async (items) => {
      const customer = await createCustomer();

      const response = await createOrder({ customerId: customer.id, items });

      expect(response.status).toBe(400);
    });

    it.each([0, -1, undefined])('rejects the item quantity %p', async (quantity) => {
      const customer = await createCustomer();
      const product = await createProduct();

      const response = await createOrder({ customerId: customer.id, items: [{ productId: product.id, quantity }] });

      expect(response.status).toBe(400);
    });

    it('rejects an item without available stock and keeps the stock untouched', async () => {
      const customer = await createCustomer();
      const product = await createProduct({ stock: 2 });

      const response = await createOrder({ customerId: customer.id, items: [{ productId: product.id, quantity: 3 }] });

      expect(response.status).toBe(400);
      const products = await api().get('/products');
      expect(products.body[0].stock).toBe(2);
    });

    it('returns 404 for an unknown customer', async () => {
      const product = await createProduct();

      const response = await createOrder({ customerId: unknownId, items: [{ productId: product.id, quantity: 1 }] });

      expect(response.status).toBe(404);
    });

    it('returns 404 for an unknown product', async () => {
      const customer = await createCustomer();

      const response = await createOrder({ customerId: customer.id, items: [{ productId: unknownId, quantity: 1 }] });

      expect(response.status).toBe(404);
    });
  });

  describe('GET /orders', () => {
    it('lists the orders from the most recent to the oldest with the status as text', async () => {
      const customer = await createCustomer();
      const product = await createProduct({ price: 10 });
      const first = await createOrder({ customerId: customer.id, items: [{ productId: product.id, quantity: 1 }] });
      const second = await createOrder({ customerId: customer.id, items: [{ productId: product.id, quantity: 2 }] });

      const response = await api().get('/orders');

      expect(response.status).toBe(200);
      expect(response.body.map((order: { id: string }) => order.id)).toEqual([second.body.id, first.body.id]);
      expect(response.body[0]).toEqual({
        id: second.body.id,
        customerId: customer.id,
        total: 20,
        status: 'PENDENTE',
        createdAt: expect.any(String),
      });
    });
  });

  describe('GET /orders/:id', () => {
    it('details an order with subtotal and total', async () => {
      await createCoupon({ code: 'LIONS10', discountPercentage: 10 });
      const customer = await createCustomer();
      const product = await createProduct({ name: 'Caneca Dev', price: 40 });
      const created = await createOrder({
        customerId: customer.id,
        items: [{ productId: product.id, quantity: 2 }],
        coupon: 'LIONS10',
      });

      const response = await api().get(`/orders/${created.body.id}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        id: created.body.id,
        customerId: customer.id,
        items: [{ productId: product.id, name: 'Caneca Dev', price: 40, quantity: 2 }],
        coupon: 'LIONS10',
        subtotal: 80,
        total: 72,
        status: 'PENDENTE',
        createdAt: expect.any(String),
      });
    });

    it('returns 404 for an unknown order', async () => {
      const response = await api().get(`/orders/${unknownId}`);

      expect(response.status).toBe(404);
    });
  });

  describe('PATCH /orders/:id/ship', () => {
    it('ships a pending order', async () => {
      const customer = await createCustomer();
      const product = await createProduct();
      const created = await createOrder({ customerId: customer.id, items: [{ productId: product.id, quantity: 1 }] });

      const response = await api().patch(`/orders/${created.body.id}/ship`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ id: created.body.id, status: 'ENVIADO' });
      const details = await api().get(`/orders/${created.body.id}`);
      expect(details.body.status).toBe('ENVIADO');
    });

    it('does not ship an order twice', async () => {
      const customer = await createCustomer();
      const product = await createProduct();
      const created = await createOrder({ customerId: customer.id, items: [{ productId: product.id, quantity: 1 }] });
      await api().patch(`/orders/${created.body.id}/ship`);

      const response = await api().patch(`/orders/${created.body.id}/ship`);

      expect(response.status).toBe(400);
    });

    it('returns 404 for an unknown order', async () => {
      const response = await api().patch(`/orders/${unknownId}/ship`);

      expect(response.status).toBe(404);
    });
  });

  describe('PATCH /orders/:id/cancel', () => {
    it('cancels a pending order and returns its items to the stock', async () => {
      const customer = await createCustomer();
      const product = await createProduct({ stock: 10 });
      const created = await createOrder({ customerId: customer.id, items: [{ productId: product.id, quantity: 4 }] });

      const response = await api().patch(`/orders/${created.body.id}/cancel`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ id: created.body.id, status: 'CANCELADO' });
      const products = await api().get('/products');
      expect(products.body[0].stock).toBe(10);
      const details = await api().get(`/orders/${created.body.id}`);
      expect(details.body.status).toBe('CANCELADO');
    });

    it('does not cancel a shipped order', async () => {
      const customer = await createCustomer();
      const product = await createProduct({ stock: 10 });
      const created = await createOrder({ customerId: customer.id, items: [{ productId: product.id, quantity: 4 }] });
      await api().patch(`/orders/${created.body.id}/ship`);

      const response = await api().patch(`/orders/${created.body.id}/cancel`);

      expect(response.status).toBe(400);
      const products = await api().get('/products');
      expect(products.body[0].stock).toBe(6);
    });

    it('does not cancel an order twice', async () => {
      const customer = await createCustomer();
      const product = await createProduct({ stock: 10 });
      const created = await createOrder({ customerId: customer.id, items: [{ productId: product.id, quantity: 4 }] });
      await api().patch(`/orders/${created.body.id}/cancel`);

      const response = await api().patch(`/orders/${created.body.id}/cancel`);

      expect(response.status).toBe(400);
      const products = await api().get('/products');
      expect(products.body[0].stock).toBe(10);
    });

    it('returns 404 for an unknown order', async () => {
      const response = await api().patch(`/orders/${unknownId}/cancel`);

      expect(response.status).toBe(404);
    });
  });
});

import { api, createCustomer, createOrder, createProduct } from './helpers/api-fixtures';
import { clearDatabase, closeDatabase } from './helpers/test-database';

describe('Customer orders API', () => {
  beforeEach(clearDatabase);
  afterAll(closeDatabase);

  describe('GET /customers/:id/orders', () => {
    it('lists only the customer orders from the newest to the oldest with status and total', async () => {
      const ana = await createCustomer({ email: 'ana@example.com' });
      const bruno = await createCustomer({ name: 'Bruno Lima', email: 'bruno@example.com' });
      const product = await createProduct({ price: 10 });
      const oldest = await createOrder({ customerId: ana.id, items: [{ productId: product.id, quantity: 1 }] });
      await createOrder({ customerId: bruno.id, items: [{ productId: product.id, quantity: 1 }] });
      const newest = await createOrder({ customerId: ana.id, items: [{ productId: product.id, quantity: 3 }] });
      await api().patch(`/orders/${oldest.body.id}/ship`);

      const response = await api().get(`/customers/${ana.id}/orders`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual([
        { id: newest.body.id, status: 'PENDENTE', total: 30, createdAt: expect.any(String) },
        { id: oldest.body.id, status: 'ENVIADO', total: 10, createdAt: expect.any(String) },
      ]);
    });

    it('returns an empty list for a customer without orders', async () => {
      const customer = await createCustomer();

      const response = await api().get(`/customers/${customer.id}/orders`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it('returns 404 for an unknown customer', async () => {
      const response = await api().get('/customers/000000000000000000000000/orders');

      expect(response.status).toBe(404);
    });
  });
});

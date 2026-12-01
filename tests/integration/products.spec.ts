import { api, createProduct } from './helpers/api-fixtures';
import { clearDatabase, closeDatabase } from './helpers/test-database';

describe('Products API', () => {
  beforeEach(clearDatabase);
  afterAll(closeDatabase);

  describe('POST /products', () => {
    it('registers a product', async () => {
      const response = await api().post('/products').send({ name: 'Boné Lions', price: 59.9, stock: 20 });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({ id: expect.any(String), name: 'Boné Lions', price: 59.9, stock: 20 });
    });

    it('starts the stock at zero when it is not informed', async () => {
      const response = await api().post('/products').send({ name: 'Boné Lions', price: 59.9 });

      expect(response.status).toBe(201);
      expect(response.body.stock).toBe(0);
    });

    it('rejects a product without name', async () => {
      const response = await api().post('/products').send({ price: 10 });

      expect(response.status).toBe(400);
    });

    it.each([undefined, 0, -5])('rejects the price %p', async (price) => {
      const response = await api().post('/products').send({ name: 'Boné Lions', price });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /products', () => {
    it('lists every product', async () => {
      await createProduct({ name: 'Caneca Dev' });
      await createProduct({ name: 'Camiseta Lions' });

      const response = await api().get('/products');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(response.body[0]).toEqual({ id: expect.any(String), name: 'Caneca Dev', price: 40, stock: 10 });
    });

    it('searches products by name ignoring case', async () => {
      await createProduct({ name: 'Caneca Dev' });
      await createProduct({ name: 'Camiseta Lions' });

      const response = await api().get('/products').query({ q: 'caneca' });

      expect(response.body).toHaveLength(1);
      expect(response.body[0].name).toBe('Caneca Dev');
    });
  });

  describe('PATCH /products/:id/stock', () => {
    it('increases the stock', async () => {
      const product = await createProduct({ stock: 10 });

      const response = await api().patch(`/products/${product.id}/stock`).send({ quantity: 5 });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ id: product.id, stock: 15 });
    });

    it('decreases the stock', async () => {
      const product = await createProduct({ stock: 10 });

      const response = await api().patch(`/products/${product.id}/stock`).send({ quantity: -10 });

      expect(response.body.stock).toBe(0);
    });

    it('never lets the stock become negative', async () => {
      const product = await createProduct({ stock: 10 });

      const response = await api().patch(`/products/${product.id}/stock`).send({ quantity: -11 });

      expect(response.status).toBe(400);
    });

    it('rejects a quantity that is not a number', async () => {
      const product = await createProduct();

      const response = await api().patch(`/products/${product.id}/stock`).send({ quantity: '5' });

      expect(response.status).toBe(400);
    });

    it('returns 404 for an unknown product', async () => {
      const response = await api().patch('/products/000000000000000000000000/stock').send({ quantity: 1 });

      expect(response.status).toBe(404);
    });
  });
});

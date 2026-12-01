import { api, createCustomer } from './helpers/api-fixtures';
import { clearDatabase, closeDatabase } from './helpers/test-database';

describe('Customers API', () => {
  beforeEach(clearDatabase);
  afterAll(closeDatabase);

  describe('POST /customers', () => {
    it('registers a customer saving the e-mail in lower case', async () => {
      const response = await api()
        .post('/customers')
        .send({ name: 'Carla Dias', email: 'Carla@Example.com', vip: true });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        id: expect.any(String),
        name: 'Carla Dias',
        email: 'carla@example.com',
        vip: true,
      });
    });

    it('registers a regular customer when vip is not informed', async () => {
      const response = await api().post('/customers').send({ name: 'Carla Dias', email: 'carla@example.com' });

      expect(response.body.vip).toBe(false);
    });

    it.each([
      { email: 'carla@example.com' },
      { name: 'Carla Dias' },
    ])('rejects a customer without name or e-mail: %p', async (body) => {
      const response = await api().post('/customers').send(body);

      expect(response.status).toBe(400);
    });

    it('rejects an invalid e-mail', async () => {
      const response = await api().post('/customers').send({ name: 'Carla Dias', email: 'carla.example.com' });

      expect(response.status).toBe(400);
    });

    it('rejects a duplicated e-mail', async () => {
      await createCustomer({ email: 'carla@example.com' });

      const response = await api().post('/customers').send({ name: 'Outra Carla', email: 'CARLA@example.com' });

      expect(response.status).toBe(409);
    });
  });

  describe('GET /customers/:id', () => {
    it('finds a customer', async () => {
      const customer = await createCustomer();

      const response = await api().get(`/customers/${customer.id}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(customer);
    });

    it('returns 404 for an unknown customer', async () => {
      const response = await api().get('/customers/000000000000000000000000');

      expect(response.status).toBe(404);
    });
  });

  describe('PUT /customers/:id', () => {
    it('updates name and e-mail', async () => {
      const customer = await createCustomer();

      const response = await api()
        .put(`/customers/${customer.id}`)
        .send({ name: 'Ana S.', email: 'ana.souza@example.com' });

      expect(response.status).toBe(200);
      const updated = await api().get(`/customers/${customer.id}`);
      expect(updated.body).toMatchObject({ name: 'Ana S.', email: 'ana.souza@example.com' });
    });

    it('keeps the e-mail when only the name is informed', async () => {
      const customer = await createCustomer();

      await api().put(`/customers/${customer.id}`).send({ name: 'Ana S.' });

      const updated = await api().get(`/customers/${customer.id}`);
      expect(updated.body).toMatchObject({ name: 'Ana S.', email: customer.email });
    });

    it('saves the new e-mail in lower case', async () => {
      const customer = await createCustomer();

      await api().put(`/customers/${customer.id}`).send({ email: 'Ana.Souza@Example.com' });

      const updated = await api().get(`/customers/${customer.id}`);
      expect(updated.body.email).toBe('ana.souza@example.com');
    });

    it('rejects an e-mail that belongs to another customer', async () => {
      const customer = await createCustomer({ email: 'ana@example.com' });
      await createCustomer({ name: 'Bruno Lima', email: 'bruno@example.com' });

      const response = await api().put(`/customers/${customer.id}`).send({ email: 'bruno@example.com' });

      expect(response.status).toBe(409);
    });

    it('rejects an invalid e-mail', async () => {
      const customer = await createCustomer();

      const response = await api().put(`/customers/${customer.id}`).send({ email: 'invalid' });

      expect(response.status).toBe(400);
    });

    it('returns 404 for an unknown customer', async () => {
      const response = await api().put('/customers/000000000000000000000000').send({ name: 'Ana' });

      expect(response.status).toBe(404);
    });
  });
});

import request from 'supertest';
import { app } from '../../../src/app';

export const api = () => request(app);

export async function createProduct(overrides: Record<string, unknown> = {}) {
  const response = await api()
    .post('/products')
    .send({ name: 'Caneca Dev', price: 40, stock: 10, ...overrides });
  return response.body;
}

export async function createCustomer(overrides: Record<string, unknown> = {}) {
  const response = await api()
    .post('/customers')
    .send({ name: 'Ana Souza', email: 'ana@example.com', vip: false, ...overrides });
  return response.body;
}

export async function createOrder(body: Record<string, unknown>) {
  return api().post('/orders').send(body);
}

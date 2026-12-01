import { mongoConnection } from './test-app';

const collectionNames = ['products', 'customers', 'orders', 'coupons'];

export async function clearDatabase() {
  const { database } = mongoConnection;
  await Promise.all(collectionNames.map((name) => database.collection(name).deleteMany({})));
}

export async function closeDatabase() {
  await mongoConnection.client.close();
}

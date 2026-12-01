import { getDb } from '../../../src/app';

const collectionNames = ['products', 'customers', 'orders'];

export async function clearDatabase() {
  const db = await getDb();
  await Promise.all(collectionNames.map((name) => db.collection(name).deleteMany({})));
}

export async function closeDatabase() {
  const db = await getDb();
  await db.client.close();
}

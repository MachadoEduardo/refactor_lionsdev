import { Db, MongoClient } from 'mongodb';

export interface MongoConnection {
  client: MongoClient;
  database: Db;
}

export function createMongoConnection(url: string, databaseName: string): MongoConnection {
  const client = new MongoClient(url);
  return { client, database: client.db(databaseName) };
}

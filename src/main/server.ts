import { createMongoConnection } from '../shared/infra/database/mongo-connection';
import { createApp } from './app';
import { config } from './config';
import { buildContainer } from './container';

const { database } = createMongoConnection(config.mongoUrl, config.databaseName);
const app = createApp(buildContainer(database));

app.listen(config.port, () => {
  console.log(`LionsShop API rodando em http://localhost:${config.port}`);
});

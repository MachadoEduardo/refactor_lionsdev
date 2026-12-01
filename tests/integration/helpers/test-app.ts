import { createApp } from '../../../src/main/app';
import { config } from '../../../src/main/config';
import { buildContainer } from '../../../src/main/container';
import { createMongoConnection } from '../../../src/shared/infra/database/mongo-connection';
import { EmailMessage, EmailSender } from '../../../src/shared/application/email-sender';

class SilentEmailSender implements EmailSender {
  async send(_message: EmailMessage): Promise<void> {}
}

export const mongoConnection = createMongoConnection(config.mongoUrl, config.databaseName);

export const app = createApp(buildContainer(mongoConnection.database, { emailSender: new SilentEmailSender() }));

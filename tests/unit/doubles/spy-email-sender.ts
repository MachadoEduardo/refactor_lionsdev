import { EmailMessage, EmailSender } from '../../../src/shared/application/email-sender';

export class SpyEmailSender implements EmailSender {
  readonly sentMessages: EmailMessage[] = [];

  async send(message: EmailMessage): Promise<void> {
    this.sentMessages.push(message);
  }
}

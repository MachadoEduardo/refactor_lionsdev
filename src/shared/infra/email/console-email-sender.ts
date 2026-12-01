import { EmailMessage, EmailSender } from '../../application/email-sender';

export class ConsoleEmailSender implements EmailSender {
  async send({ to, subject, body }: EmailMessage): Promise<void> {
    console.log(`[EMAIL] para: ${to} | assunto: ${subject}\n        ${body}`);
  }
}

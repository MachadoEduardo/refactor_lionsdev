import { DomainError } from '../../../shared/domain/domain-error';

const EMAIL_FORMAT = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export class Email {
  private constructor(readonly value: string) {}

  static create(address: string): Email {
    if (typeof address !== 'string' || !EMAIL_FORMAT.test(address)) {
      throw new DomainError('E-mail inválido');
    }
    return new Email(address.toLowerCase());
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }
}

import { Customer } from '../../../../src/modules/customers/domain/customer';
import { Email } from '../../../../src/modules/customers/domain/email';
import { DomainError } from '../../../../src/shared/domain/domain-error';

describe('Email', () => {
  it('keeps the address in lower case', () => {
    expect(Email.create('Ana@Example.COM').value).toBe('ana@example.com');
  });

  it.each(['ana', 'ana@example', 'ana @example.com'])('rejects the address %p', (address) => {
    expect(() => Email.create(address)).toThrow('E-mail inválido');
  });
});

describe('Customer', () => {
  const createdAt = new Date();

  it('is a regular customer unless marked as VIP', () => {
    const customer = Customer.create({ id: 'customer-1', name: 'Ana', email: 'ana@example.com', createdAt });

    expect(customer.isVip).toBe(false);
  });

  it('requires name and e-mail', () => {
    expect(() => Customer.create({ id: 'customer-1', name: '', email: 'ana@example.com', createdAt })).toThrow(
      DomainError,
    );
    expect(() => Customer.create({ id: 'customer-1', name: 'Ana', email: '', createdAt })).toThrow(DomainError);
  });

  it('can be renamed and change the e-mail', () => {
    const customer = Customer.create({ id: 'customer-1', name: 'Ana', email: 'ana@example.com', createdAt });

    customer.rename('Ana Souza');
    customer.changeEmail(Email.create('ana.souza@example.com'));

    expect(customer.name).toBe('Ana Souza');
    expect(customer.email.value).toBe('ana.souza@example.com');
  });
});

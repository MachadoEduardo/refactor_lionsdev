import { GetCustomer } from '../../../../src/modules/customers/application/get-customer';
import { RegisterCustomer } from '../../../../src/modules/customers/application/register-customer';
import { UpdateCustomer } from '../../../../src/modules/customers/application/update-customer';
import { ConflictError, NotFoundError } from '../../../../src/shared/application/application-errors';
import { FixedClock } from '../../doubles/fixed-clock';
import { InMemoryCustomerRepository } from '../../doubles/in-memory-customer-repository';

describe('Customer use cases', () => {
  let customerRepository: InMemoryCustomerRepository;
  let registerCustomer: RegisterCustomer;

  beforeEach(() => {
    customerRepository = new InMemoryCustomerRepository();
    registerCustomer = new RegisterCustomer(customerRepository, new FixedClock());
  });

  describe('RegisterCustomer', () => {
    it('saves the new customer', async () => {
      const customer = await registerCustomer.execute({ name: 'Ana', email: 'ana@example.com', vip: true });

      expect(await customerRepository.findById(customer.id)).toBe(customer);
      expect(customer.isVip).toBe(true);
    });

    it('does not accept two customers with the same e-mail', async () => {
      await registerCustomer.execute({ name: 'Ana', email: 'ana@example.com' });

      await expect(registerCustomer.execute({ name: 'Outra Ana', email: 'ANA@example.com' })).rejects.toThrow(
        ConflictError,
      );
    });
  });

  describe('GetCustomer', () => {
    it('fails for an unknown customer', async () => {
      await expect(new GetCustomer(customerRepository).execute('unknown')).rejects.toThrow(NotFoundError);
    });
  });

  describe('UpdateCustomer', () => {
    it('updates the name and saves the e-mail in lower case', async () => {
      const customer = await registerCustomer.execute({ name: 'Ana', email: 'ana@example.com' });

      await new UpdateCustomer(customerRepository).execute({
        customerId: customer.id,
        name: 'Ana Souza',
        email: 'Ana.Souza@Example.com',
      });

      const updated = await customerRepository.findById(customer.id);
      expect(updated?.name).toBe('Ana Souza');
      expect(updated?.email.value).toBe('ana.souza@example.com');
    });

    it('does not accept an e-mail that belongs to another customer', async () => {
      const ana = await registerCustomer.execute({ name: 'Ana', email: 'ana@example.com' });
      await registerCustomer.execute({ name: 'Bruno', email: 'bruno@example.com' });

      await expect(
        new UpdateCustomer(customerRepository).execute({ customerId: ana.id, email: 'BRUNO@example.com' }),
      ).rejects.toThrow(ConflictError);
    });

    it('accepts the customer own e-mail', async () => {
      const ana = await registerCustomer.execute({ name: 'Ana', email: 'ana@example.com' });

      await expect(
        new UpdateCustomer(customerRepository).execute({ customerId: ana.id, email: 'ana@example.com' }),
      ).resolves.toBe(ana);
    });

    it('fails for an unknown customer', async () => {
      await expect(
        new UpdateCustomer(customerRepository).execute({ customerId: 'unknown', name: 'Ana' }),
      ).rejects.toThrow(NotFoundError);
    });
  });
});

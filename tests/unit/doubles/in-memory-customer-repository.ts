import { Customer } from '../../../src/modules/customers/domain/customer';
import { CustomerRepository } from '../../../src/modules/customers/domain/customer-repository';
import { Email } from '../../../src/modules/customers/domain/email';

export class InMemoryCustomerRepository implements CustomerRepository {
  private readonly customers = new Map<string, Customer>();
  private lastId = 0;

  nextId(): string {
    this.lastId += 1;
    return `customer-${this.lastId}`;
  }

  async save(customer: Customer): Promise<void> {
    this.customers.set(customer.id, customer);
  }

  async findById(id: string): Promise<Customer | null> {
    return this.customers.get(id) ?? null;
  }

  async findByEmail(email: Email): Promise<Customer | null> {
    return [...this.customers.values()].find((customer) => customer.email.equals(email)) ?? null;
  }
}

import { ConflictError } from '../../../shared/application/application-errors';
import { Clock } from '../../../shared/application/clock';
import { Customer } from '../domain/customer';
import { CustomerRepository } from '../domain/customer-repository';

export interface RegisterCustomerInput {
  name: string;
  email: string;
  vip?: boolean;
}

export class RegisterCustomer {
  constructor(
    private readonly customerRepository: CustomerRepository,
    private readonly clock: Clock,
  ) {}

  async execute({ name, email, vip }: RegisterCustomerInput): Promise<Customer> {
    const customer = Customer.create({
      id: this.customerRepository.nextId(),
      name,
      email,
      vip,
      createdAt: this.clock.now(),
    });
    await this.ensureEmailIsAvailable(customer);
    await this.customerRepository.save(customer);
    return customer;
  }

  private async ensureEmailIsAvailable(customer: Customer) {
    const customerWithSameEmail = await this.customerRepository.findByEmail(customer.email);
    if (customerWithSameEmail) {
      throw new ConflictError('Já existe um cliente com este e-mail');
    }
  }
}

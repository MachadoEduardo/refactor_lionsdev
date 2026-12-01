import { ConflictError, NotFoundError } from '../../../shared/application/application-errors';
import { Customer } from '../domain/customer';
import { CustomerRepository } from '../domain/customer-repository';
import { Email } from '../domain/email';

export interface UpdateCustomerInput {
  customerId: string;
  name?: string;
  email?: string;
}

export class UpdateCustomer {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute({ customerId, name, email }: UpdateCustomerInput): Promise<Customer> {
    const newEmail = email ? Email.create(email) : undefined;
    const customer = await this.findCustomer(customerId);
    if (name) customer.rename(name);
    if (newEmail) await this.changeEmail(customer, newEmail);
    await this.customerRepository.save(customer);
    return customer;
  }

  private async findCustomer(customerId: string): Promise<Customer> {
    const customer = await this.customerRepository.findById(customerId);
    if (!customer) {
      throw new NotFoundError('Cliente não encontrado');
    }
    return customer;
  }

  private async changeEmail(customer: Customer, newEmail: Email) {
    const customerWithSameEmail = await this.customerRepository.findByEmail(newEmail);
    if (customerWithSameEmail && customerWithSameEmail.id !== customer.id) {
      throw new ConflictError('Já existe um cliente com este e-mail');
    }
    customer.changeEmail(newEmail);
  }
}

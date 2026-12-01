import { NotFoundError } from '../../../shared/application/application-errors';
import { Customer } from '../domain/customer';
import { CustomerRepository } from '../domain/customer-repository';

export class GetCustomer {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(customerId: string): Promise<Customer> {
    const customer = await this.customerRepository.findById(customerId);
    if (!customer) {
      throw new NotFoundError('Cliente não encontrado');
    }
    return customer;
  }
}

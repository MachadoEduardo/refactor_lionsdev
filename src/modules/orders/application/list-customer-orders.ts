import { NotFoundError } from '../../../shared/application/application-errors';
import { CustomerRepository } from '../../customers/domain/customer-repository';
import { Order } from '../domain/order';
import { OrderRepository } from '../domain/order-repository';

export class ListCustomerOrders {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly customerRepository: CustomerRepository,
  ) {}

  async execute(customerId: string): Promise<Order[]> {
    await this.ensureCustomerExists(customerId);
    return this.orderRepository.findByCustomerFromNewest(customerId);
  }

  private async ensureCustomerExists(customerId: string) {
    const customer = await this.customerRepository.findById(customerId);
    if (!customer) {
      throw new NotFoundError('Cliente não encontrado');
    }
  }
}

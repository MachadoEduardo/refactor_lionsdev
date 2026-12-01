import { Clock } from '../../../shared/application/clock';
import { EmailSender } from '../../../shared/application/email-sender';
import { CustomerRepository } from '../../customers/domain/customer-repository';
import { Order } from '../domain/order';
import { OrderRepository } from '../domain/order-repository';
import { findExistingOrder } from './find-existing-order';
import { orderShippedEmail } from './order-emails';

export class ShipOrder {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly customerRepository: CustomerRepository,
    private readonly emailSender: EmailSender,
    private readonly clock: Clock,
  ) {}

  async execute(orderId: string): Promise<Order> {
    const order = await findExistingOrder(this.orderRepository, orderId);
    order.ship(this.clock.now());
    await this.orderRepository.save(order);
    await this.notifyCustomer(order);
    return order;
  }

  private async notifyCustomer(order: Order) {
    const customer = await this.customerRepository.findById(order.customerId);
    if (customer) {
      await this.emailSender.send(orderShippedEmail(customer));
    }
  }
}

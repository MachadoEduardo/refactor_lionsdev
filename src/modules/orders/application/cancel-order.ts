import { Clock } from '../../../shared/application/clock';
import { EmailSender } from '../../../shared/application/email-sender';
import { CustomerRepository } from '../../customers/domain/customer-repository';
import { Product } from '../../products/domain/product';
import { ProductRepository } from '../../products/domain/product-repository';
import { Order } from '../domain/order';
import { OrderRepository } from '../domain/order-repository';
import { findExistingOrder } from './find-existing-order';
import { orderCanceledEmail } from './order-emails';

export class CancelOrder {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly productRepository: ProductRepository,
    private readonly customerRepository: CustomerRepository,
    private readonly emailSender: EmailSender,
    private readonly clock: Clock,
  ) {}

  async execute(orderId: string): Promise<Order> {
    const order = await findExistingOrder(this.orderRepository, orderId);
    order.cancel(this.clock.now());
    const restockedProducts = await this.returnItemsToStock(order);
    await this.productRepository.saveAll(restockedProducts);
    await this.orderRepository.save(order);
    await this.notifyCustomer(order);
    return order;
  }

  private async returnItemsToStock(order: Order): Promise<Product[]> {
    const productsById = new Map<string, Product>();
    for (const item of order.items) {
      const product = productsById.get(item.productId) ?? (await this.productRepository.findById(item.productId));
      if (!product) continue;
      product.returnToStock(item.quantity);
      productsById.set(product.id, product);
    }
    return [...productsById.values()];
  }

  private async notifyCustomer(order: Order) {
    const customer = await this.customerRepository.findById(order.customerId);
    if (customer) {
      await this.emailSender.send(orderCanceledEmail(customer));
    }
  }
}

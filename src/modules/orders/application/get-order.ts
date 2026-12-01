import { Order } from '../domain/order';
import { OrderRepository } from '../domain/order-repository';
import { findExistingOrder } from './find-existing-order';

export class GetOrder {
  constructor(private readonly orderRepository: OrderRepository) {}

  execute(orderId: string): Promise<Order> {
    return findExistingOrder(this.orderRepository, orderId);
  }
}

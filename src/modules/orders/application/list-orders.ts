import { Order } from '../domain/order';
import { OrderRepository } from '../domain/order-repository';

export class ListOrders {
  constructor(private readonly orderRepository: OrderRepository) {}

  execute(): Promise<Order[]> {
    return this.orderRepository.findAllFromNewest();
  }
}

import { NotFoundError } from '../../../shared/application/application-errors';
import { Order } from '../domain/order';
import { OrderRepository } from '../domain/order-repository';

export async function findExistingOrder(orderRepository: OrderRepository, orderId: string): Promise<Order> {
  const order = await orderRepository.findById(orderId);
  if (!order) {
    throw new NotFoundError('Pedido não encontrado');
  }
  return order;
}

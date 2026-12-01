import { Order } from '../../../src/modules/orders/domain/order';
import { OrderRepository } from '../../../src/modules/orders/domain/order-repository';

export class InMemoryOrderRepository implements OrderRepository {
  private readonly orders = new Map<string, Order>();
  private lastId = 0;

  nextId(): string {
    this.lastId += 1;
    return `order-${this.lastId}`;
  }

  async save(order: Order): Promise<void> {
    this.orders.set(order.id, order);
  }

  async findById(id: string): Promise<Order | null> {
    return this.orders.get(id) ?? null;
  }

  async findAllFromNewest(): Promise<Order[]> {
    return [...this.orders.values()].sort((first, second) => second.createdAt.getTime() - first.createdAt.getTime());
  }

  async findByCustomerFromNewest(customerId: string): Promise<Order[]> {
    const orders = await this.findAllFromNewest();
    return orders.filter((order) => order.customerId === customerId);
  }

  async hasCustomerUsedCoupon(customerId: string, couponCode: string): Promise<boolean> {
    return [...this.orders.values()].some(
      (order) => order.customerId === customerId && order.couponCode === couponCode,
    );
  }
}

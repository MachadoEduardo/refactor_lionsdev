import { Order } from './order';

export interface OrderRepository {
  nextId(): string;
  save(order: Order): Promise<void>;
  findById(id: string): Promise<Order | null>;
  findAllFromNewest(): Promise<Order[]>;
  findByCustomerFromNewest(customerId: string): Promise<Order[]>;
  hasCustomerUsedCoupon(customerId: string, couponCode: string): Promise<boolean>;
}

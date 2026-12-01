import { Order } from './order';

export interface OrderRepository {
  nextId(): string;
  save(order: Order): Promise<void>;
  findById(id: string): Promise<Order | null>;
  findAllFromNewest(): Promise<Order[]>;
}

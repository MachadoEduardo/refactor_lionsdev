import { OrderRepository } from '../../orders/domain/order-repository';
import { buildRevenueReport, RevenueReport } from '../domain/revenue-report';

export class GetRevenueReport {
  constructor(private readonly orderRepository: OrderRepository) {}

  async execute(): Promise<RevenueReport> {
    const orders = await this.orderRepository.findAllFromNewest();
    return buildRevenueReport(orders);
  }
}

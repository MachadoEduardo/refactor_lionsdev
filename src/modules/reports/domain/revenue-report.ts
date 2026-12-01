import { roundToCents } from '../../../shared/domain/money';
import { Order } from '../../orders/domain/order';

export interface RevenueReport {
  orders: number;
  revenue: number;
}

export function buildRevenueReport(orders: Order[]): RevenueReport {
  const validOrders = orders.filter((order) => !order.isCanceled);
  const revenue = validOrders.reduce((sum, order) => sum + order.total, 0);
  return { orders: validOrders.length, revenue: roundToCents(revenue) };
}

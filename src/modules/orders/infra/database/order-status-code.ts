import { OrderStatus } from '../../domain/order-status';

const statusCodes: Record<OrderStatus, number> = {
  [OrderStatus.Pending]: 1,
  [OrderStatus.Shipped]: 2,
  [OrderStatus.Canceled]: 3,
};

export function toOrderStatusCode(status: OrderStatus): number {
  return statusCodes[status];
}

export function toOrderStatus(code: number): OrderStatus {
  const status = (Object.keys(statusCodes) as OrderStatus[]).find((candidate) => statusCodes[candidate] === code);
  if (!status) {
    throw new Error(`Código de status de pedido desconhecido: ${code}`);
  }
  return status;
}

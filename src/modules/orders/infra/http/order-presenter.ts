import { Order } from '../../domain/order';
import { toOrderStatusCode } from '../database/order-status-code';

export function toPlacedOrderResponse(order: Order) {
  return { id: order.id, total: order.total, status: toOrderStatusCode(order.status) };
}

export function toOrderSummaryResponse(order: Order) {
  return {
    id: order.id,
    customerId: order.customerId,
    total: order.total,
    status: order.status,
    createdAt: order.createdAt,
  };
}

export function toCustomerOrderResponse(order: Order) {
  return { id: order.id, status: order.status, total: order.total, createdAt: order.createdAt };
}

export function toOrderDetailsResponse(order: Order) {
  return {
    id: order.id,
    customerId: order.customerId,
    items: order.items.map((item) => ({
      productId: item.productId,
      name: item.productName,
      price: item.unitPrice,
      quantity: item.quantity,
    })),
    coupon: order.couponCode,
    subtotal: order.subtotal,
    total: order.total,
    status: order.status,
    createdAt: order.createdAt,
  };
}

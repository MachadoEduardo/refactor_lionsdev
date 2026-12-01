import { Order } from '../../../../src/modules/orders/domain/order';
import { OrderItem } from '../../../../src/modules/orders/domain/order-item';
import { calculateOrderTotal } from '../../../../src/modules/orders/domain/order-pricing';
import { OrderStatus } from '../../../../src/modules/orders/domain/order-status';
import { DomainError } from '../../../../src/shared/domain/domain-error';

function createItem(unitPrice = 40, quantity = 2) {
  return OrderItem.create({ productId: 'product-1', productName: 'Caneca Dev', unitPrice, quantity });
}

function placeOrder(items = [createItem()]) {
  return Order.place({
    id: 'order-1',
    customerId: 'customer-1',
    isVipCustomer: false,
    items,
    coupon: null,
    placedAt: new Date(),
  });
}

describe('OrderItem', () => {
  it.each([0, -1])('rejects the quantity %p', (quantity) => {
    expect(() => createItem(40, quantity)).toThrow('Quantidade inválida');
  });

  it('knows its subtotal', () => {
    expect(createItem(40, 3).subtotal).toBe(120);
  });
});

describe('calculateOrderTotal', () => {
  it('applies the coupon discount', () => {
    expect(calculateOrderTotal({ subtotal: 100, couponDiscountPercentage: 30, isVipCustomer: false })).toBe(70);
  });

  it('applies the VIP discount after the coupon', () => {
    expect(calculateOrderTotal({ subtotal: 100, couponDiscountPercentage: 10, isVipCustomer: true })).toBe(85.5);
  });

  it('rounds the total to cents', () => {
    expect(calculateOrderTotal({ subtotal: 79.9, couponDiscountPercentage: 0, isVipCustomer: true })).toBe(75.91);
  });
});

describe('Order', () => {
  it('is born pending with subtotal and total', () => {
    const order = placeOrder([createItem(40, 2), createItem(10, 1)]);

    expect(order.status).toBe(OrderStatus.Pending);
    expect(order.subtotal).toBe(90);
    expect(order.total).toBe(90);
  });

  it('needs at least one item', () => {
    expect(() => placeOrder([])).toThrow('Pedido vazio');
  });

  it('keeps the applied coupon code', () => {
    const order = Order.place({
      id: 'order-1',
      customerId: 'customer-1',
      isVipCustomer: false,
      items: [createItem(100, 1)],
      coupon: { code: 'LIONS10', discountPercentage: 10 },
      placedAt: new Date(),
    });

    expect(order.couponCode).toBe('LIONS10');
    expect(order.total).toBe(90);
  });

  it('ships a pending order', () => {
    const order = placeOrder();
    const shippedAt = new Date();

    order.ship(shippedAt);

    expect(order.status).toBe(OrderStatus.Shipped);
    expect(order.shippedAt).toBe(shippedAt);
  });

  it('only ships pending orders', () => {
    const order = placeOrder();
    order.ship(new Date());

    expect(() => order.ship(new Date())).toThrow(DomainError);
  });
});

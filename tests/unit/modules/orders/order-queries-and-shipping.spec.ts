import { GetOrder } from '../../../../src/modules/orders/application/get-order';
import { ListOrders } from '../../../../src/modules/orders/application/list-orders';
import { ShipOrder } from '../../../../src/modules/orders/application/ship-order';
import { OrderStatus } from '../../../../src/modules/orders/domain/order-status';
import { NotFoundError } from '../../../../src/shared/application/application-errors';
import { DomainError } from '../../../../src/shared/domain/domain-error';
import { createOrderTestContext } from './order-test-context';

describe('Order queries and shipping', () => {
  let context: ReturnType<typeof createOrderTestContext>;
  let shipOrder: ShipOrder;

  beforeEach(() => {
    context = createOrderTestContext();
    shipOrder = new ShipOrder(context.orderRepository, context.customerRepository, context.emailSender, context.clock);
  });

  async function givenPlacedOrder(placedAt = new Date('2026-01-15T12:00:00Z')) {
    context.clock.travelTo(placedAt);
    const customer = await context.givenCustomer();
    const product = await context.givenProduct();
    return context.placeOrder.execute({ customerId: customer.id, items: [{ productId: product.id, quantity: 1 }] });
  }

  describe('ListOrders', () => {
    it('lists orders from the newest to the oldest', async () => {
      const oldest = await givenPlacedOrder(new Date('2026-01-01T10:00:00Z'));
      const newest = await givenPlacedOrder(new Date('2026-01-02T10:00:00Z'));

      const orders = await new ListOrders(context.orderRepository).execute();

      expect(orders.map((order) => order.id)).toEqual([newest.id, oldest.id]);
    });
  });

  describe('GetOrder', () => {
    it('fails for an unknown order', async () => {
      await expect(new GetOrder(context.orderRepository).execute('unknown')).rejects.toThrow(NotFoundError);
    });
  });

  describe('ShipOrder', () => {
    it('ships the order and notifies the customer', async () => {
      const order = await givenPlacedOrder();

      await shipOrder.execute(order.id);

      expect((await context.orderRepository.findById(order.id))?.status).toBe(OrderStatus.Shipped);
      expect(context.emailSender.sentMessages.at(-1)?.subject).toBe('Pedido enviado!');
    });

    it('does not ship an order twice', async () => {
      const order = await givenPlacedOrder();
      await shipOrder.execute(order.id);

      await expect(shipOrder.execute(order.id)).rejects.toThrow(DomainError);
    });

    it('fails for an unknown order', async () => {
      await expect(shipOrder.execute('unknown')).rejects.toThrow(NotFoundError);
    });
  });
});

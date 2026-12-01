import { CancelOrder } from '../../../../src/modules/orders/application/cancel-order';
import { OrderStatus } from '../../../../src/modules/orders/domain/order-status';
import { ShipOrder } from '../../../../src/modules/orders/application/ship-order';
import { GetRevenueReport } from '../../../../src/modules/reports/application/get-revenue-report';
import { NotFoundError } from '../../../../src/shared/application/application-errors';
import { createOrderTestContext } from './order-test-context';

describe('CancelOrder', () => {
  let context: ReturnType<typeof createOrderTestContext>;
  let cancelOrder: CancelOrder;

  beforeEach(() => {
    context = createOrderTestContext();
    cancelOrder = new CancelOrder(
      context.orderRepository,
      context.productRepository,
      context.customerRepository,
      context.emailSender,
      context.clock,
    );
  });

  async function givenPlacedOrder(quantity = 4) {
    const customer = await context.givenCustomer();
    const product = await context.givenProduct({ stock: 10 });
    const order = await context.placeOrder.execute({
      customerId: customer.id,
      items: [{ productId: product.id, quantity }],
    });
    return { customer, product, order };
  }

  it('cancels a pending order', async () => {
    const { order } = await givenPlacedOrder();

    await cancelOrder.execute(order.id);

    const canceled = await context.orderRepository.findById(order.id);
    expect(canceled?.status).toBe(OrderStatus.Canceled);
    expect(canceled?.canceledAt).toEqual(context.clock.now());
  });

  it('returns the items to the stock', async () => {
    const { product, order } = await givenPlacedOrder(4);

    await cancelOrder.execute(order.id);

    expect((await context.productRepository.findById(product.id))?.stock).toBe(10);
  });

  it('notifies the customer about the cancellation', async () => {
    const { customer, order } = await givenPlacedOrder();

    await cancelOrder.execute(order.id);

    expect(context.emailSender.sentMessages.at(-1)).toEqual({
      to: customer.email.value,
      subject: 'Pedido cancelado',
      body: 'Olá Ana Souza, seu pedido foi cancelado.',
    });
  });

  it('does not cancel a shipped order', async () => {
    const { product, order } = await givenPlacedOrder(4);
    await new ShipOrder(context.orderRepository, context.customerRepository, context.emailSender, context.clock).execute(
      order.id,
    );

    await expect(cancelOrder.execute(order.id)).rejects.toThrow('Só pedidos pendentes podem ser cancelados');
    expect((await context.productRepository.findById(product.id))?.stock).toBe(6);
  });

  it('removes the canceled order from the revenue report', async () => {
    const { order } = await givenPlacedOrder();

    await cancelOrder.execute(order.id);

    expect(await new GetRevenueReport(context.orderRepository).execute()).toEqual({ orders: 0, revenue: 0 });
  });

  it('fails for an unknown order', async () => {
    await expect(cancelOrder.execute('unknown')).rejects.toThrow(NotFoundError);
  });
});

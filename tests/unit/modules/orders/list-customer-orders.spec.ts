import { CancelOrder } from '../../../../src/modules/orders/application/cancel-order';
import { ListCustomerOrders } from '../../../../src/modules/orders/application/list-customer-orders';
import { OrderStatus } from '../../../../src/modules/orders/domain/order-status';
import { NotFoundError } from '../../../../src/shared/application/application-errors';
import { createOrderTestContext } from './order-test-context';

describe('ListCustomerOrders', () => {
  let context: ReturnType<typeof createOrderTestContext>;
  let listCustomerOrders: ListCustomerOrders;

  beforeEach(() => {
    context = createOrderTestContext();
    listCustomerOrders = new ListCustomerOrders(context.orderRepository, context.customerRepository);
  });

  async function placeOrderAt(customerId: string, productId: string, quantity: number, placedAt: string) {
    context.clock.travelTo(new Date(placedAt));
    return context.placeOrder.execute({ customerId, items: [{ productId, quantity }] });
  }

  it('lists only the customer orders from the newest to the oldest', async () => {
    const ana = await context.givenCustomer();
    const bruno = await context.givenCustomer();
    const product = await context.givenProduct({ price: 10, stock: 20 });
    const oldest = await placeOrderAt(ana.id, product.id, 1, '2026-01-01T10:00:00Z');
    await placeOrderAt(bruno.id, product.id, 1, '2026-01-02T10:00:00Z');
    const newest = await placeOrderAt(ana.id, product.id, 2, '2026-01-03T10:00:00Z');

    const orders = await listCustomerOrders.execute(ana.id);

    expect(orders.map((order) => order.id)).toEqual([newest.id, oldest.id]);
  });

  it('shows the status and the total of each order', async () => {
    const customer = await context.givenCustomer();
    const product = await context.givenProduct({ price: 10, stock: 20 });
    const order = await placeOrderAt(customer.id, product.id, 3, '2026-01-01T10:00:00Z');
    await new CancelOrder(
      context.orderRepository,
      context.productRepository,
      context.customerRepository,
      context.emailSender,
      context.clock,
    ).execute(order.id);

    const [listedOrder] = await listCustomerOrders.execute(customer.id);

    expect(listedOrder.status).toBe(OrderStatus.Canceled);
    expect(listedOrder.total).toBe(30);
  });

  it('fails for an unknown customer', async () => {
    await expect(listCustomerOrders.execute('unknown')).rejects.toThrow(NotFoundError);
  });
});

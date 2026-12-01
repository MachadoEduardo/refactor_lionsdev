import { GetRevenueReport } from '../../../../src/modules/reports/application/get-revenue-report';
import { createOrderTestContext } from '../orders/order-test-context';

describe('GetRevenueReport', () => {
  it('counts the orders and sums their totals', async () => {
    const context = createOrderTestContext();
    const customer = await context.givenCustomer({ vip: true });
    const product = await context.givenProduct({ price: 100 });
    await context.givenCoupon('BLACKFRIDAY', 30);
    await context.placeOrder.execute({
      customerId: customer.id,
      items: [{ productId: product.id, quantity: 1 }],
      coupon: 'BLACKFRIDAY',
    });
    await context.placeOrder.execute({ customerId: customer.id, items: [{ productId: product.id, quantity: 1 }] });

    const report = await new GetRevenueReport(context.orderRepository).execute();

    expect(report).toEqual({ orders: 2, revenue: 161.5 });
  });

  it('returns zero when there are no orders', async () => {
    const context = createOrderTestContext();

    expect(await new GetRevenueReport(context.orderRepository).execute()).toEqual({ orders: 0, revenue: 0 });
  });
});

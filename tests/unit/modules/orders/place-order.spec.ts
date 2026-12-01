import { InvalidInputError, NotFoundError } from '../../../../src/shared/application/application-errors';
import { DomainError } from '../../../../src/shared/domain/domain-error';
import { createOrderTestContext } from './order-test-context';

describe('PlaceOrder', () => {
  let context: ReturnType<typeof createOrderTestContext>;

  beforeEach(() => {
    context = createOrderTestContext();
  });

  it('saves a pending order and reduces the stock', async () => {
    const customer = await context.givenCustomer();
    const product = await context.givenProduct({ price: 40, stock: 10 });

    const order = await context.placeOrder.execute({
      customerId: customer.id,
      items: [{ productId: product.id, quantity: 3 }],
    });

    expect(order.total).toBe(120);
    expect(await context.orderRepository.findById(order.id)).toBe(order);
    expect((await context.productRepository.findById(product.id))?.stock).toBe(7);
  });

  it('sends a confirmation e-mail to the customer', async () => {
    const customer = await context.givenCustomer();
    const product = await context.givenProduct({ price: 40 });

    await context.placeOrder.execute({ customerId: customer.id, items: [{ productId: product.id, quantity: 1 }] });

    expect(context.emailSender.sentMessages).toEqual([
      { to: customer.email.value, subject: 'Pedido recebido!', body: 'Olá Ana Souza, recebemos seu pedido de R$ 40.' },
    ]);
  });

  it('applies the coupon and then the VIP discount', async () => {
    const customer = await context.givenCustomer({ vip: true });
    const product = await context.givenProduct({ price: 100 });
    await context.givenCoupon('LIONS10', 10);

    const order = await context.placeOrder.execute({
      customerId: customer.id,
      items: [{ productId: product.id, quantity: 1 }],
      coupon: 'LIONS10',
    });

    expect(order.total).toBe(85.5);
    expect(order.couponCode).toBe('LIONS10');
  });

  it('rejects an unknown coupon', async () => {
    const customer = await context.givenCustomer();
    const product = await context.givenProduct();

    await expect(
      context.placeOrder.execute({
        customerId: customer.id,
        items: [{ productId: product.id, quantity: 1 }],
        coupon: 'NOPE',
      }),
    ).rejects.toThrow('Cupom inválido');
  });

  it('counts the stock of a product requested in more than one item', async () => {
    const customer = await context.givenCustomer();
    const product = await context.givenProduct({ stock: 3 });

    await expect(
      context.placeOrder.execute({
        customerId: customer.id,
        items: [
          { productId: product.id, quantity: 2 },
          { productId: product.id, quantity: 2 },
        ],
      }),
    ).rejects.toThrow(DomainError);
  });

  it('keeps stock and orders untouched when an item has no stock', async () => {
    const customer = await context.givenCustomer();
    const product = await context.givenProduct({ stock: 2 });

    await expect(
      context.placeOrder.execute({ customerId: customer.id, items: [{ productId: product.id, quantity: 3 }] }),
    ).rejects.toThrow('Estoque insuficiente para Caneca Dev');

    expect((await context.productRepository.findById(product.id))?.stock).toBe(2);
    expect(await context.orderRepository.findAllFromNewest()).toHaveLength(0);
  });

  it('requires the customer id', async () => {
    await expect(context.placeOrder.execute({ customerId: '', items: [] })).rejects.toThrow(InvalidInputError);
  });

  it('fails for an unknown customer', async () => {
    await expect(context.placeOrder.execute({ customerId: 'unknown', items: [] })).rejects.toThrow(NotFoundError);
  });

  it('fails for an unknown product', async () => {
    const customer = await context.givenCustomer();

    await expect(
      context.placeOrder.execute({ customerId: customer.id, items: [{ productId: 'unknown', quantity: 1 }] }),
    ).rejects.toThrow(NotFoundError);
  });

  it('rejects an order without items', async () => {
    const customer = await context.givenCustomer();

    await expect(context.placeOrder.execute({ customerId: customer.id, items: [] })).rejects.toThrow('Pedido vazio');
  });
});

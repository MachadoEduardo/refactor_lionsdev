import { Product } from '../../../../src/modules/products/domain/product';
import { DomainError } from '../../../../src/shared/domain/domain-error';

function createProduct(stock = 10) {
  return Product.create({ id: 'product-1', name: 'Caneca Dev', price: 39.9, stock, createdAt: new Date() });
}

describe('Product', () => {
  it('starts with zero stock when it is not informed', () => {
    const product = Product.create({ id: 'product-1', name: 'Caneca Dev', price: 39.9, createdAt: new Date() });

    expect(product.stock).toBe(0);
  });

  it('requires a name', () => {
    expect(() => Product.create({ id: 'product-1', name: '', price: 10, createdAt: new Date() })).toThrow(DomainError);
  });

  it.each([0, -1])('rejects the price %p', (price) => {
    expect(() => Product.create({ id: 'product-1', name: 'Caneca', price, createdAt: new Date() })).toThrow(
      'Preço inválido',
    );
  });

  it('rejects a negative initial stock', () => {
    expect(() => createProduct(-1)).toThrow('Estoque não pode ficar negativo');
  });

  it('adjusts the stock up and down', () => {
    const product = createProduct(10);

    product.adjustStock(5);
    product.adjustStock(-15);

    expect(product.stock).toBe(0);
  });

  it('never lets the stock become negative', () => {
    const product = createProduct(1);

    expect(() => product.adjustStock(-2)).toThrow('Estoque não pode ficar negativo');
    expect(product.stock).toBe(1);
  });

  it('refuses to remove more items than it has in stock', () => {
    const product = createProduct(2);

    expect(() => product.removeFromStock(3)).toThrow('Estoque insuficiente para Caneca Dev');
  });

  it('returns items to the stock', () => {
    const product = createProduct(2);

    product.removeFromStock(2);
    product.returnToStock(2);

    expect(product.stock).toBe(2);
  });
});

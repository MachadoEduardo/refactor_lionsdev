import { AdjustProductStock } from '../../../../src/modules/products/application/adjust-product-stock';
import { ListProducts } from '../../../../src/modules/products/application/list-products';
import { RegisterProduct } from '../../../../src/modules/products/application/register-product';
import { NotFoundError } from '../../../../src/shared/application/application-errors';
import { FixedClock } from '../../doubles/fixed-clock';
import { InMemoryProductRepository } from '../../doubles/in-memory-product-repository';

describe('Product use cases', () => {
  let productRepository: InMemoryProductRepository;
  let registerProduct: RegisterProduct;

  beforeEach(() => {
    productRepository = new InMemoryProductRepository();
    registerProduct = new RegisterProduct(productRepository, new FixedClock());
  });

  describe('RegisterProduct', () => {
    it('saves the new product', async () => {
      const product = await registerProduct.execute({ name: 'Caneca Dev', price: 39.9, stock: 5 });

      expect((await productRepository.findById(product.id))?.name).toBe('Caneca Dev');
    });
  });

  describe('ListProducts', () => {
    it('filters products by part of the name', async () => {
      await registerProduct.execute({ name: 'Caneca Dev', price: 39.9 });
      await registerProduct.execute({ name: 'Camiseta Lions', price: 79.9 });

      const products = await new ListProducts(productRepository).execute('caneca');

      expect(products.map((product) => product.name)).toEqual(['Caneca Dev']);
    });
  });

  describe('AdjustProductStock', () => {
    it('saves the adjusted stock', async () => {
      const product = await registerProduct.execute({ name: 'Caneca Dev', price: 39.9, stock: 5 });

      await new AdjustProductStock(productRepository).execute({ productId: product.id, quantity: -2 });

      expect((await productRepository.findById(product.id))?.stock).toBe(3);
    });

    it('fails for an unknown product', async () => {
      const adjustProductStock = new AdjustProductStock(productRepository);

      await expect(adjustProductStock.execute({ productId: 'unknown', quantity: 1 })).rejects.toThrow(NotFoundError);
    });
  });
});

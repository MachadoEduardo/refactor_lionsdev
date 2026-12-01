import { Product } from '../../../src/modules/products/domain/product';
import { ProductRepository } from '../../../src/modules/products/domain/product-repository';

export class InMemoryProductRepository implements ProductRepository {
  private readonly products = new Map<string, Product>();
  private lastId = 0;

  nextId(): string {
    this.lastId += 1;
    return `product-${this.lastId}`;
  }

  async save(product: Product): Promise<void> {
    this.products.set(product.id, product);
  }

  async saveAll(products: Product[]): Promise<void> {
    products.forEach((product) => this.products.set(product.id, product));
  }

  async findById(id: string): Promise<Product | null> {
    return this.products.get(id) ?? null;
  }

  async findAll(nameContains?: string): Promise<Product[]> {
    const products = [...this.products.values()];
    if (!nameContains) return products;
    return products.filter((product) => product.name.toLowerCase().includes(nameContains.toLowerCase()));
  }
}

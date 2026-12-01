import { Product } from '../../../src/modules/products/domain/product';
import { ProductRepository } from '../../../src/modules/products/domain/product-repository';

function copyOf(product: Product): Product {
  return Product.restore({
    id: product.id,
    name: product.name,
    price: product.price,
    stock: product.stock,
    createdAt: product.createdAt,
  });
}

export class InMemoryProductRepository implements ProductRepository {
  private readonly products = new Map<string, Product>();
  private lastId = 0;

  nextId(): string {
    this.lastId += 1;
    return `product-${this.lastId}`;
  }

  async save(product: Product): Promise<void> {
    this.products.set(product.id, copyOf(product));
  }

  async saveAll(products: Product[]): Promise<void> {
    products.forEach((product) => this.products.set(product.id, copyOf(product)));
  }

  async findById(id: string): Promise<Product | null> {
    const product = this.products.get(id);
    return product ? copyOf(product) : null;
  }

  async findAll(nameContains?: string): Promise<Product[]> {
    const products = [...this.products.values()].map(copyOf);
    if (!nameContains) return products;
    return products.filter((product) => product.name.toLowerCase().includes(nameContains.toLowerCase()));
  }
}

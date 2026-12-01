import { Product } from '../domain/product';
import { ProductRepository } from '../domain/product-repository';

export class ListProducts {
  constructor(private readonly productRepository: ProductRepository) {}

  execute(nameContains?: string): Promise<Product[]> {
    return this.productRepository.findAll(nameContains);
  }
}

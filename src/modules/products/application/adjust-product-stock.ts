import { NotFoundError } from '../../../shared/application/application-errors';
import { Product } from '../domain/product';
import { ProductRepository } from '../domain/product-repository';

export interface AdjustProductStockInput {
  productId: string;
  quantity: number;
}

export class AdjustProductStock {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute({ productId, quantity }: AdjustProductStockInput): Promise<Product> {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new NotFoundError('Produto não encontrado');
    }
    product.adjustStock(quantity);
    await this.productRepository.save(product);
    return product;
  }
}

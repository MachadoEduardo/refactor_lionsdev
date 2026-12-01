import { Clock } from '../../../shared/application/clock';
import { Product } from '../domain/product';
import { ProductRepository } from '../domain/product-repository';

export interface RegisterProductInput {
  name: string;
  price: number;
  stock?: number;
}

export class RegisterProduct {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly clock: Clock,
  ) {}

  async execute({ name, price, stock }: RegisterProductInput): Promise<Product> {
    const product = Product.create({
      id: this.productRepository.nextId(),
      name,
      price,
      stock,
      createdAt: this.clock.now(),
    });
    await this.productRepository.save(product);
    return product;
  }
}

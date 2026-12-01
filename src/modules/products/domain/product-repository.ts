import { Product } from './product';

export interface ProductRepository {
  nextId(): string;
  save(product: Product): Promise<void>;
  saveAll(products: Product[]): Promise<void>;
  findById(id: string): Promise<Product | null>;
  findAll(nameContains?: string): Promise<Product[]>;
}

import { DomainError } from '../../../shared/domain/domain-error';

export interface ProductProps {
  id: string;
  name: string;
  price: number;
  stock: number;
  createdAt: Date;
}

export interface NewProductProps {
  id: string;
  name: string;
  price: number;
  stock?: number;
  createdAt: Date;
}

export class Product {
  private constructor(private readonly props: ProductProps) {}

  static create({ id, name, price, stock = 0, createdAt }: NewProductProps): Product {
    Product.assertValidName(name);
    Product.assertValidPrice(price);
    Product.assertValidStock(stock);
    return new Product({ id, name, price, stock, createdAt });
  }

  static restore(props: ProductProps): Product {
    return new Product({ ...props });
  }

  get id() {
    return this.props.id;
  }

  get name() {
    return this.props.name;
  }

  get price() {
    return this.props.price;
  }

  get stock() {
    return this.props.stock;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  hasStockFor(quantity: number): boolean {
    return this.props.stock >= quantity;
  }

  adjustStock(quantity: number): void {
    if (typeof quantity !== 'number' || Number.isNaN(quantity)) {
      throw new DomainError('A quantidade deve ser um número');
    }
    Product.assertValidStock(this.props.stock + quantity);
    this.props.stock += quantity;
  }

  removeFromStock(quantity: number): void {
    if (!this.hasStockFor(quantity)) {
      throw new DomainError(`Estoque insuficiente para ${this.props.name}`);
    }
    this.adjustStock(-quantity);
  }

  returnToStock(quantity: number): void {
    this.adjustStock(quantity);
  }

  private static assertValidName(name: string) {
    if (!name) {
      throw new DomainError('Nome é obrigatório');
    }
  }

  private static assertValidPrice(price: number) {
    if (typeof price !== 'number' || price <= 0) {
      throw new DomainError('Preço inválido');
    }
  }

  private static assertValidStock(stock: number) {
    if (typeof stock !== 'number' || stock < 0) {
      throw new DomainError('Estoque não pode ficar negativo');
    }
  }
}

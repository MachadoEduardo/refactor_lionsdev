import { DomainError } from '../../../shared/domain/domain-error';

export interface OrderItemProps {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
}

export class OrderItem {
  private constructor(private readonly props: OrderItemProps) {}

  static create(props: OrderItemProps): OrderItem {
    if (typeof props.quantity !== 'number' || props.quantity <= 0) {
      throw new DomainError('Quantidade inválida');
    }
    return new OrderItem({ ...props });
  }

  static restore(props: OrderItemProps): OrderItem {
    return new OrderItem({ ...props });
  }

  get productId() {
    return this.props.productId;
  }

  get productName() {
    return this.props.productName;
  }

  get unitPrice() {
    return this.props.unitPrice;
  }

  get quantity() {
    return this.props.quantity;
  }

  get subtotal(): number {
    return this.props.unitPrice * this.props.quantity;
  }
}

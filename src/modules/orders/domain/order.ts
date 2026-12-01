import { DomainError } from '../../../shared/domain/domain-error';
import { OrderItem } from './order-item';
import { calculateOrderTotal } from './order-pricing';
import { OrderStatus } from './order-status';

export interface AppliedCoupon {
  code: string;
  discountPercentage: number;
}

export interface PlaceOrderProps {
  id: string;
  customerId: string;
  isVipCustomer: boolean;
  items: OrderItem[];
  coupon: AppliedCoupon | null;
  placedAt: Date;
}

export interface OrderProps {
  id: string;
  customerId: string;
  items: OrderItem[];
  couponCode: string | null;
  total: number;
  status: OrderStatus;
  createdAt: Date;
  shippedAt: Date | null;
  canceledAt: Date | null;
}

export class Order {
  private constructor(private readonly props: OrderProps) {}

  static place({ id, customerId, isVipCustomer, items, coupon, placedAt }: PlaceOrderProps): Order {
    if (items.length === 0) {
      throw new DomainError('Pedido vazio');
    }
    const total = calculateOrderTotal({
      subtotal: Order.sumItems(items),
      couponDiscountPercentage: coupon?.discountPercentage ?? 0,
      isVipCustomer,
    });
    return new Order({
      id,
      customerId,
      items,
      couponCode: coupon?.code ?? null,
      total,
      status: OrderStatus.Pending,
      createdAt: placedAt,
      shippedAt: null,
      canceledAt: null,
    });
  }

  static restore(props: OrderProps): Order {
    return new Order({ ...props });
  }

  get id() {
    return this.props.id;
  }

  get customerId() {
    return this.props.customerId;
  }

  get items(): readonly OrderItem[] {
    return this.props.items;
  }

  get couponCode() {
    return this.props.couponCode;
  }

  get subtotal(): number {
    return Order.sumItems(this.props.items);
  }

  get total() {
    return this.props.total;
  }

  get status() {
    return this.props.status;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get shippedAt() {
    return this.props.shippedAt;
  }

  get canceledAt() {
    return this.props.canceledAt;
  }

  get isCanceled(): boolean {
    return this.props.status === OrderStatus.Canceled;
  }

  ship(shippedAt: Date): void {
    this.assertIsPending('Só pedidos pendentes podem ser enviados');
    this.props.status = OrderStatus.Shipped;
    this.props.shippedAt = shippedAt;
  }

  cancel(canceledAt: Date): void {
    this.assertIsPending('Só pedidos pendentes podem ser cancelados');
    this.props.status = OrderStatus.Canceled;
    this.props.canceledAt = canceledAt;
  }

  private assertIsPending(message: string) {
    if (this.props.status !== OrderStatus.Pending) {
      throw new DomainError(message);
    }
  }

  private static sumItems(items: readonly OrderItem[]): number {
    return items.reduce((sum, item) => sum + item.subtotal, 0);
  }
}

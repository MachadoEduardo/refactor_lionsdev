import { InvalidInputError, NotFoundError } from '../../../shared/application/application-errors';
import { Clock } from '../../../shared/application/clock';
import { EmailSender } from '../../../shared/application/email-sender';
import { DomainError } from '../../../shared/domain/domain-error';
import { Coupon, normalizeCouponCode } from '../../coupons/domain/coupon';
import { CouponRepository } from '../../coupons/domain/coupon-repository';
import { Customer } from '../../customers/domain/customer';
import { CustomerRepository } from '../../customers/domain/customer-repository';
import { Product } from '../../products/domain/product';
import { ProductRepository } from '../../products/domain/product-repository';
import { Order } from '../domain/order';
import { OrderItem } from '../domain/order-item';
import { OrderRepository } from '../domain/order-repository';
import { orderReceivedEmail } from './order-emails';

export interface RequestedItem {
  productId: string;
  quantity: number;
}

export interface PlaceOrderInput {
  customerId: string;
  items?: RequestedItem[];
  coupon?: string;
}

interface ReservedItems {
  orderItems: OrderItem[];
  reservedProducts: Product[];
}

export class PlaceOrder {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly customerRepository: CustomerRepository,
    private readonly productRepository: ProductRepository,
    private readonly couponRepository: CouponRepository,
    private readonly emailSender: EmailSender,
    private readonly clock: Clock,
  ) {}

  async execute({ customerId, items = [], coupon: couponCode }: PlaceOrderInput): Promise<Order> {
    const placedAt = this.clock.now();
    const customer = await this.findCustomer(customerId);
    const { orderItems, reservedProducts } = await this.reserveItems(items);
    const coupon = couponCode ? await this.findUsableCoupon(couponCode, customer, placedAt) : null;

    const order = Order.place({
      id: this.orderRepository.nextId(),
      customerId: customer.id,
      isVipCustomer: customer.isVip,
      items: orderItems,
      coupon,
      placedAt,
    });

    await this.productRepository.saveAll(reservedProducts);
    await this.orderRepository.save(order);
    await this.emailSender.send(orderReceivedEmail(customer, order));
    return order;
  }

  private async findCustomer(customerId: string): Promise<Customer> {
    if (!customerId) {
      throw new InvalidInputError('customerId é obrigatório');
    }
    const customer = await this.customerRepository.findById(customerId);
    if (!customer) {
      throw new NotFoundError('Cliente não encontrado');
    }
    return customer;
  }

  private async reserveItems(requestedItems: RequestedItem[]): Promise<ReservedItems> {
    const productsById = new Map<string, Product>();
    const orderItems: OrderItem[] = [];
    for (const { productId, quantity } of requestedItems) {
      const product = productsById.get(productId) ?? (await this.findProduct(productId));
      orderItems.push(this.reserveItem(product, quantity));
      productsById.set(product.id, product);
    }
    return { orderItems, reservedProducts: [...productsById.values()] };
  }

  private reserveItem(product: Product, quantity: number): OrderItem {
    const orderItem = OrderItem.create({
      productId: product.id,
      productName: product.name,
      unitPrice: product.price,
      quantity,
    });
    product.removeFromStock(quantity);
    return orderItem;
  }

  private async findProduct(productId: string): Promise<Product> {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new NotFoundError(`Produto ${productId} não encontrado`);
    }
    return product;
  }

  private async findUsableCoupon(couponCode: string, customer: Customer, placedAt: Date): Promise<Coupon> {
    const coupon = await this.findCoupon(couponCode);
    this.ensureCouponIsWithinValidity(coupon, placedAt);
    await this.ensureCouponWasNotUsedByCustomer(coupon, customer);
    return coupon;
  }

  private async findCoupon(couponCode: string): Promise<Coupon> {
    const coupon = await this.couponRepository.findByCode(normalizeCouponCode(String(couponCode)));
    if (!coupon) {
      throw new DomainError('Cupom inválido');
    }
    return coupon;
  }

  private ensureCouponIsWithinValidity(coupon: Coupon, placedAt: Date) {
    if (!coupon.isValidAt(placedAt)) {
      throw new DomainError('Cupom fora da validade');
    }
  }

  private async ensureCouponWasNotUsedByCustomer(coupon: Coupon, customer: Customer) {
    const alreadyUsed = await this.orderRepository.hasCustomerUsedCoupon(customer.id, coupon.code);
    if (alreadyUsed) {
      throw new DomainError('Este cliente já utilizou este cupom');
    }
  }
}

import { DomainError } from '../../../shared/domain/domain-error';

export interface CouponProps {
  id: string;
  code: string;
  discountPercentage: number;
  expiresAt: Date;
  createdAt: Date;
}

export function normalizeCouponCode(code: string): string {
  return code.trim().toUpperCase();
}

export class Coupon {
  private constructor(private readonly props: CouponProps) {}

  static create(props: CouponProps): Coupon {
    Coupon.assertValidCode(props.code);
    Coupon.assertValidDiscountPercentage(props.discountPercentage);
    Coupon.assertValidExpiration(props.expiresAt);
    return new Coupon({ ...props, code: normalizeCouponCode(props.code) });
  }

  static restore(props: CouponProps): Coupon {
    return new Coupon({ ...props });
  }

  get id() {
    return this.props.id;
  }

  get code() {
    return this.props.code;
  }

  get discountPercentage() {
    return this.props.discountPercentage;
  }

  get expiresAt() {
    return this.props.expiresAt;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  isValidAt(date: Date): boolean {
    return date.getTime() <= this.props.expiresAt.getTime();
  }

  private static assertValidCode(code: string) {
    if (typeof code !== 'string' || !code.trim()) {
      throw new DomainError('Código do cupom é obrigatório');
    }
  }

  private static assertValidDiscountPercentage(discountPercentage: number) {
    if (typeof discountPercentage !== 'number' || discountPercentage <= 0 || discountPercentage > 100) {
      throw new DomainError('Percentual de desconto deve ser maior que 0 e no máximo 100');
    }
  }

  private static assertValidExpiration(expiresAt: Date) {
    if (!(expiresAt instanceof Date) || Number.isNaN(expiresAt.getTime())) {
      throw new DomainError('Data de validade inválida');
    }
  }
}

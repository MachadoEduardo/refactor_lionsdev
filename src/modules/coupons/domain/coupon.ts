export interface CouponProps {
  code: string;
  discountPercentage: number;
}

export class Coupon {
  private constructor(private readonly props: CouponProps) {}

  static restore(props: CouponProps): Coupon {
    return new Coupon({ ...props });
  }

  get code() {
    return this.props.code;
  }

  get discountPercentage() {
    return this.props.discountPercentage;
  }
}

import { Coupon } from '../domain/coupon';
import { CouponRepository } from '../domain/coupon-repository';

const fixedCoupons = [
  Coupon.restore({ code: 'LIONS10', discountPercentage: 10 }),
  Coupon.restore({ code: 'BLACKFRIDAY', discountPercentage: 30 }),
];

export class FixedCouponRepository implements CouponRepository {
  async findByCode(code: string): Promise<Coupon | null> {
    return fixedCoupons.find((coupon) => coupon.code === code) ?? null;
  }
}

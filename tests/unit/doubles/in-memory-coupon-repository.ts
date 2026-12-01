import { Coupon } from '../../../src/modules/coupons/domain/coupon';
import { CouponRepository } from '../../../src/modules/coupons/domain/coupon-repository';

export class InMemoryCouponRepository implements CouponRepository {
  private readonly coupons = new Map<string, Coupon>();

  async save(coupon: Coupon): Promise<void> {
    this.coupons.set(coupon.code, coupon);
  }

  async findByCode(code: string): Promise<Coupon | null> {
    return this.coupons.get(code) ?? null;
  }
}

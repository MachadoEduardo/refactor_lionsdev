import { Coupon } from './coupon';

export interface CouponRepository {
  findByCode(code: string): Promise<Coupon | null>;
}

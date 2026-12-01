import { Coupon } from './coupon';

export interface CouponRepository {
  nextId(): string;
  save(coupon: Coupon): Promise<void>;
  findByCode(code: string): Promise<Coupon | null>;
}

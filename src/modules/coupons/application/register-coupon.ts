import { ConflictError } from '../../../shared/application/application-errors';
import { Clock } from '../../../shared/application/clock';
import { Coupon } from '../domain/coupon';
import { CouponRepository } from '../domain/coupon-repository';

export interface RegisterCouponInput {
  code: string;
  discountPercentage: number;
  expiresAt: string;
}

export class RegisterCoupon {
  constructor(
    private readonly couponRepository: CouponRepository,
    private readonly clock: Clock,
  ) {}

  async execute({ code, discountPercentage, expiresAt }: RegisterCouponInput): Promise<Coupon> {
    const coupon = Coupon.create({
      id: this.couponRepository.nextId(),
      code,
      discountPercentage,
      expiresAt: new Date(expiresAt),
      createdAt: this.clock.now(),
    });
    await this.ensureCodeIsAvailable(coupon.code);
    await this.couponRepository.save(coupon);
    return coupon;
  }

  private async ensureCodeIsAvailable(code: string) {
    const couponWithSameCode = await this.couponRepository.findByCode(code);
    if (couponWithSameCode) {
      throw new ConflictError('Já existe um cupom com este código');
    }
  }
}

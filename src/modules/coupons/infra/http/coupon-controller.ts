import { Request, Response } from 'express';
import { RegisterCoupon } from '../../application/register-coupon';
import { Coupon } from '../../domain/coupon';

function toCouponResponse(coupon: Coupon) {
  return {
    id: coupon.id,
    code: coupon.code,
    discountPercentage: coupon.discountPercentage,
    expiresAt: coupon.expiresAt,
  };
}

export class CouponController {
  constructor(private readonly registerCoupon: RegisterCoupon) {}

  register = async (request: Request, response: Response) => {
    const coupon = await this.registerCoupon.execute(request.body);
    response.status(201).json(toCouponResponse(coupon));
  };
}

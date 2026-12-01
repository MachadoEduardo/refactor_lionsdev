import { applyPercentageDiscount, roundToCents } from '../../../shared/domain/money';

export const VIP_DISCOUNT_PERCENTAGE = 5;

export interface OrderPricingInput {
  subtotal: number;
  couponDiscountPercentage: number;
  isVipCustomer: boolean;
}

export function calculateOrderTotal({ subtotal, couponDiscountPercentage, isVipCustomer }: OrderPricingInput): number {
  const totalWithCoupon = applyPercentageDiscount(subtotal, couponDiscountPercentage);
  const vipDiscountPercentage = isVipCustomer ? VIP_DISCOUNT_PERCENTAGE : 0;
  const totalWithVipDiscount = applyPercentageDiscount(totalWithCoupon, vipDiscountPercentage);
  return roundToCents(totalWithVipDiscount);
}

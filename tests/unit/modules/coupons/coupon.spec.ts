import { Coupon } from '../../../../src/modules/coupons/domain/coupon';

const validCoupon = {
  id: 'coupon-1',
  code: ' natal25 ',
  discountPercentage: 25,
  expiresAt: new Date('2026-12-25T23:59:59Z'),
  createdAt: new Date('2026-12-01T00:00:00Z'),
};

describe('Coupon', () => {
  it('keeps the code trimmed and in upper case', () => {
    expect(Coupon.create(validCoupon).code).toBe('NATAL25');
  });

  it('requires a code', () => {
    expect(() => Coupon.create({ ...validCoupon, code: '  ' })).toThrow('Código do cupom é obrigatório');
  });

  it.each([0, -10, 101])('rejects the discount percentage %p', (discountPercentage) => {
    expect(() => Coupon.create({ ...validCoupon, discountPercentage })).toThrow(
      'Percentual de desconto deve ser maior que 0 e no máximo 100',
    );
  });

  it('rejects an invalid expiration date', () => {
    expect(() => Coupon.create({ ...validCoupon, expiresAt: new Date('amanhã') })).toThrow(
      'Data de validade inválida',
    );
  });

  it('is valid until the expiration moment', () => {
    const coupon = Coupon.create(validCoupon);

    expect(coupon.isValidAt(new Date('2026-12-25T23:59:59Z'))).toBe(true);
    expect(coupon.isValidAt(new Date('2026-12-26T00:00:00Z'))).toBe(false);
  });
});

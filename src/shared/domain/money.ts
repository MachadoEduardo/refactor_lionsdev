export function roundToCents(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function applyPercentageDiscount(amount: number, percentage: number): number {
  return amount - (amount * percentage) / 100;
}

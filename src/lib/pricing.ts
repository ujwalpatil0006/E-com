export const FREE_SHIPPING_THRESHOLD = 99900;
export const SHIPPING_FEE = 9900;
export const TAX_RATE = 0.05;
export const LOYALTY_POINTS_PER_RUPEE = 0.01;

export function calculateShipping(subtotal: number) {
  return subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FEE;
}

export function calculateTax(taxable: number) {
  return Math.max(0, Math.round(taxable * TAX_RATE));
}

export function calculateLoyaltyPoints(total: number) {
  return Math.floor((total / 100) * LOYALTY_POINTS_PER_RUPEE);
}

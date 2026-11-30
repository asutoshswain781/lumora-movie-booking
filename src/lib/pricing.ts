export type FoodLine = { unitPricePaise: number; quantity: number };
export type CouponRule = { type: "percent" | "fixed"; value: number; maxDiscountPaise?: number; firstBookingOnly?: boolean; code?: string };

export function calculateTotals(seatPrices: number[], foodLines: FoodLine[], coupon?: CouponRule, firstBooking = false) {
  const subtotalPaise = seatPrices.reduce((sum, amount) => sum + amount, 0);
  const foodTotalPaise = foodLines.reduce((sum, line) => sum + line.unitPricePaise * line.quantity, 0);
  const conveniencePaise = seatPrices.length * 3000;
  const beforeDiscount = subtotalPaise + foodTotalPaise;
  let discountPaise = 0;
  if (coupon && (!coupon.firstBookingOnly || firstBooking)) {
    discountPaise = coupon.type === "percent" ? Math.round(beforeDiscount * coupon.value / 100) : coupon.value;
    if (coupon.maxDiscountPaise !== undefined) discountPaise = Math.min(discountPaise, coupon.maxDiscountPaise);
    discountPaise = Math.min(Math.max(0, discountPaise), beforeDiscount);
  }
  const gstPaise = Math.round((beforeDiscount - discountPaise + conveniencePaise) * 18 / 100);
  return { subtotalPaise, foodTotalPaise, conveniencePaise, discountPaise, gstPaise, totalPaise: beforeDiscount - discountPaise + conveniencePaise + gstPaise };
}

export function seatPrice(basePrice: number, type: string) {
  const multipliers: Record<string, number> = { SILVER: 0.8, GOLD: 1, PLATINUM: 1.25, RECLINER: 1.8 };
  return Math.round(basePrice * (multipliers[type] ?? 1));
}

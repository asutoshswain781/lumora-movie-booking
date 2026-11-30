import { describe, expect, it } from "vitest";
import { calculateTotals, seatPrice } from "../src/lib/pricing";

describe("booking pricing", () => {
  it("prices each category in integer paise and adds convenience fee and 18% GST", () => {
    expect(seatPrice(25_000, "SILVER")).toBe(20_000);
    expect(seatPrice(25_000, "RECLINER")).toBe(45_000);
    expect(calculateTotals([10_000, 20_000], [{ unitPricePaise: 1_000, quantity: 2 }])).toEqual({
      subtotalPaise: 30_000, foodTotalPaise: 2_000, conveniencePaise: 6_000,
      discountPaise: 0, gstPaise: 6_840, totalPaise: 44_840
    });
  });

  it("caps percentage discounts and only applies first booking codes to a first booking", () => {
    const coupon = { type: "percent" as const, value: 10, maxDiscountPaise: 15_000 };
    expect(calculateTotals([200_000], [], coupon).discountPaise).toBe(15_000);
    const first = { type: "fixed" as const, value: 5_000, firstBookingOnly: true };
    expect(calculateTotals([20_000], [], first, false).discountPaise).toBe(0);
    expect(calculateTotals([20_000], [], first, true).discountPaise).toBe(5_000);
  });
});

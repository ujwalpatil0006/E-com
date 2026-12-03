import { describe, expect, it } from "vitest";

import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
  calculateLoyaltyPoints,
  calculateShipping,
  calculateTax,
} from "@/lib/pricing";

describe("calculateShipping", () => {
  it("is free for empty carts", () => {
    expect(calculateShipping(0)).toBe(0);
  });

  it("charges below the free-shipping threshold", () => {
    expect(calculateShipping(FREE_SHIPPING_THRESHOLD - 1)).toBe(SHIPPING_FEE);
  });

  it("is free at and above the threshold", () => {
    expect(calculateShipping(FREE_SHIPPING_THRESHOLD)).toBe(0);
    expect(calculateShipping(FREE_SHIPPING_THRESHOLD + 50_000)).toBe(0);
  });
});

describe("calculateTax", () => {
  it("rounds to the nearest paise at 5%", () => {
    expect(calculateTax(100_000)).toBe(5_000);
    expect(calculateTax(99_999)).toBe(5_000);
    expect(calculateTax(1_234)).toBe(62);
  });

  it("never returns negative tax", () => {
    expect(calculateTax(-500)).toBe(0);
  });
});

describe("calculateLoyaltyPoints", () => {
  it("awards one point per ₹100", () => {
    expect(calculateLoyaltyPoints(100_000)).toBe(10);
    expect(calculateLoyaltyPoints(349_900)).toBe(34);
  });

  it("floors partial points", () => {
    expect(calculateLoyaltyPoints(9_999)).toBe(0);
    expect(calculateLoyaltyPoints(19_999)).toBe(1);
  });
});

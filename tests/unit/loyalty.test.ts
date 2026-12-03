import { describe, expect, it } from "vitest";

import { loyaltyTiers, nextTierProgress } from "@/lib/loyalty";

describe("nextTierProgress", () => {
  it("shows a fresh silver member at zero progress", () => {
    expect(nextTierProgress(0, "SILVER")).toEqual({
      progress: 0,
      remaining: 1000,
      nextLabel: loyaltyTiers.GOLD.label,
    });
  });

  it("tracks progress towards gold", () => {
    expect(nextTierProgress(250, "SILVER")).toMatchObject({
      progress: 25,
      remaining: 750,
      nextLabel: "Gold",
    });
  });

  it("tracks progress from gold to platinum", () => {
    expect(nextTierProgress(3000, "GOLD")).toMatchObject({
      progress: 50,
      remaining: 2000,
      nextLabel: "Platinum",
    });
  });

  it("caps at 100% for platinum members", () => {
    expect(nextTierProgress(50_000, "PLATINUM")).toEqual({
      progress: 100,
      remaining: 0,
      nextLabel: null,
    });
  });

  it("does not go below zero for points under the tier threshold", () => {
    expect(nextTierProgress(0, "GOLD")).toMatchObject({
      progress: 0,
      remaining: 5000,
    });
  });
});

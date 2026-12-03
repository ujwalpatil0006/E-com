import { afterEach, describe, expect, it, vi } from "vitest";

import {
  canCancelOrder,
  canReturnOrder,
  fulfillmentSteps,
  orderProgress,
  orderStatusLabels,
} from "@/lib/order-status";

describe("orderStatusLabels", () => {
  it("covers every fulfilment step", () => {
    for (const status of fulfillmentSteps) {
      expect(orderStatusLabels[status]).toBeTruthy();
    }
  });
});

describe("orderProgress", () => {
  it("progresses through fulfilment", () => {
    expect(orderProgress("CONFIRMED")).toBe(20);
    expect(orderProgress("PROCESSING")).toBe(40);
    expect(orderProgress("SHIPPED")).toBe(60);
    expect(orderProgress("OUT_FOR_DELIVERY")).toBe(80);
    expect(orderProgress("DELIVERED")).toBe(100);
  });

  it("resets terminal states", () => {
    expect(orderProgress("CANCELLED")).toBe(0);
    expect(orderProgress("RETURNED")).toBe(0);
    expect(orderProgress("PENDING_PAYMENT")).toBe(0);
  });
});

describe("canCancelOrder", () => {
  it("allows cancellation before dispatch", () => {
    expect(canCancelOrder("PENDING_PAYMENT")).toBe(true);
    expect(canCancelOrder("CONFIRMED")).toBe(true);
    expect(canCancelOrder("PROCESSING")).toBe(true);
  });

  it("blocks cancellation once shipped or terminal", () => {
    expect(canCancelOrder("SHIPPED")).toBe(false);
    expect(canCancelOrder("DELIVERED")).toBe(false);
    expect(canCancelOrder("CANCELLED")).toBe(false);
  });
});

describe("canReturnOrder", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("requires a delivered order", () => {
    expect(canReturnOrder("SHIPPED")).toBe(false);
    expect(canReturnOrder("CANCELLED")).toBe(false);
    expect(canReturnOrder("DELIVERED")).toBe(true);
  });

  it("allows returns within 15 days of delivery", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-02-01T00:00:00Z"));
    expect(canReturnOrder("DELIVERED", new Date("2026-01-20T00:00:00Z"))).toBe(true);
  });

  it("blocks returns after 15 days", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-02-20T00:00:00Z"));
    expect(canReturnOrder("DELIVERED", new Date("2026-01-20T00:00:00Z"))).toBe(false);
  });
});

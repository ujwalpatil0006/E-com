import type { Coupon } from "@/generated/prisma/client";
import { db } from "@/lib/db";

export {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
  TAX_RATE,
  LOYALTY_POINTS_PER_RUPEE,
  calculateShipping,
  calculateTax,
  calculateLoyaltyPoints,
} from "@/lib/pricing";

export type AppliedCoupon = {
  id: string;
  code: string;
  description: string | null;
  discount: number;
};

export type CouponResult =
  | { ok: true; coupon: AppliedCoupon }
  | { ok: false; error: string };

function computeCouponDiscount(coupon: Coupon, subtotal: number) {
  const raw =
    coupon.type === "PERCENTAGE"
      ? Math.round((subtotal * coupon.value) / 100)
      : coupon.value;
  return Math.min(subtotal, coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw);
}

export async function validateCoupon({
  code,
  subtotal,
  userId,
}: {
  code: string;
  subtotal: number;
  userId?: string;
}): Promise<CouponResult> {
  const normalized = code.trim().toUpperCase();

  if (!normalized) {
    return { ok: false, error: "Enter a coupon code" };
  }

  const coupon = await db.coupon.findUnique({ where: { code: normalized } });
  const now = new Date();

  if (!coupon || !coupon.isActive) {
    return { ok: false, error: "That coupon code is not valid" };
  }

  if (coupon.startsAt > now) {
    return { ok: false, error: "This coupon is not active yet" };
  }

  if (coupon.expiresAt < now) {
    return { ok: false, error: "This coupon has expired" };
  }

  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    return { ok: false, error: "This coupon has reached its usage limit" };
  }

  if (subtotal < coupon.minOrderValue) {
    return {
      ok: false,
      error: `Add ${new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(Math.ceil((coupon.minOrderValue - subtotal) / 100))} more to use this code`,
    };
  }

  if (userId) {
    const redeemed = await db.couponRedemption.findFirst({
      where: { couponId: coupon.id, userId },
      select: { id: true },
    });

    if (redeemed) {
      return { ok: false, error: "You have already used this coupon" };
    }
  }

  return {
    ok: true,
    coupon: {
      id: coupon.id,
      code: coupon.code,
      description: coupon.description,
      discount: computeCouponDiscount(coupon, subtotal),
    },
  };
}

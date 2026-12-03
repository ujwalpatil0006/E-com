import { db } from "@/lib/db";

export async function getActiveCoupons() {
  const now = new Date();

  const coupons = await db.coupon.findMany({
    where: {
      isActive: true,
      startsAt: { lte: now },
      expiresAt: { gt: now },
    },
    orderBy: { createdAt: "asc" },
    take: 6,
  });

  return coupons
    .filter((coupon) => !coupon.usageLimit || coupon.usedCount < coupon.usageLimit)
    .slice(0, 4);
}

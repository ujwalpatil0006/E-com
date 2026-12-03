import type { Metadata } from "next";
import { TicketPercent } from "lucide-react";

import { CouponActions } from "@/components/admin/coupon-actions";
import { CouponForm } from "@/components/admin/coupon-form";
import { formatCurrency, formatDate } from "@/lib/format";
import { requireAdmin } from "@/lib/guards";
import { getAdminCoupons } from "@/server/repositories/admin";

export const metadata: Metadata = {
  title: "Coupons",
  description: "Create and manage VELORA coupons.",
};

export default async function AdminCouponsPage() {
  await requireAdmin();
  const coupons = await getAdminCoupons();
  const now = new Date();

  return (
    <div className="space-y-4">
      <div>
        <p className="font-mono text-[0.62rem] tracking-[0.22em] text-primary uppercase">
          Growth
        </p>
        <h1 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-ink">
          Coupons
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {coupons.filter((coupon) => coupon.isActive).length} active of {coupons.length} codes
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <div className="overflow-hidden rounded-xl border border-border bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="border-b border-border bg-muted/30 text-[0.6rem] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-2.5">Code</th>
                  <th className="px-4 py-2.5">Discount</th>
                  <th className="px-4 py-2.5">Min order</th>
                  <th className="px-4 py-2.5">Usage</th>
                  <th className="px-4 py-2.5">Expires</th>
                  <th className="px-4 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {coupons.map((coupon) => {
                  const expired = coupon.expiresAt < now;
                  return (
                    <tr key={coupon.id} className="hover:bg-muted/20">
                      <td className="px-4 py-3">
                        <p className="font-mono font-semibold text-ink">{coupon.code}</p>
                        {coupon.description ? (
                          <p className="max-w-[220px] truncate text-[0.6rem] text-muted-foreground">
                            {coupon.description}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-ink">
                        {coupon.type === "PERCENTAGE"
                          ? `${coupon.value}% off`
                          : `${formatCurrency(coupon.value)} off`}
                        {coupon.type === "PERCENTAGE" && coupon.maxDiscount ? (
                          <p className="text-[0.58rem] text-muted-foreground">
                            up to {formatCurrency(coupon.maxDiscount)}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {coupon.minOrderValue
                          ? formatCurrency(coupon.minOrderValue)
                          : "None"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {coupon.usedCount}
                        {coupon.usageLimit ? ` / ${coupon.usageLimit}` : " / ∞"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            expired ? "text-destructive" : "text-muted-foreground"
                          }
                        >
                          {formatDate(coupon.expiresAt)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <CouponActions id={coupon.id} active={coupon.isActive} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {!coupons.length ? (
            <div className="px-4 py-16 text-center">
              <TicketPercent className="mx-auto size-8 text-muted-foreground/40" />
              <p className="mt-2 text-sm font-medium text-ink">No coupons yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Create one on the right to start a campaign.
              </p>
            </div>
          ) : null}
        </div>

        <div>
          <CouponForm />
        </div>
      </div>
    </div>
  );
}

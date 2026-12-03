import { Sparkles } from "lucide-react";

import { loyaltyTiers, nextTierProgress, type LoyaltyTier } from "@/lib/loyalty";

export function LoyaltyProgress({
  points,
  tier,
}: {
  points: number;
  tier: LoyaltyTier;
}) {
  const { progress, remaining, nextLabel } = nextTierProgress(points, tier);
  const meta = loyaltyTiers[tier];

  return (
    <div className="rounded-xl border border-border bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-[0.62rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            <Sparkles className="size-3.5 text-primary" />
            VELORA Circle
          </div>
          <p className="mt-2 font-heading text-2xl font-semibold text-ink">
            {points.toLocaleString("en-IN")}
            <span className="ml-1 text-sm font-normal text-muted-foreground">points</span>
          </p>
        </div>
        <span className="rounded-full border border-primary/20 bg-primary/[0.06] px-2.5 py-1 text-[0.6rem] font-semibold tracking-wide text-primary uppercase">
          {meta.label}
        </span>
      </div>

      <div className="mt-4">
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-cyan-brand"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 text-[0.68rem] text-muted-foreground">
          {nextLabel
            ? `${remaining.toLocaleString("en-IN")} points to ${nextLabel}`
            : "You've reached the highest tier"}
        </p>
      </div>
    </div>
  );
}

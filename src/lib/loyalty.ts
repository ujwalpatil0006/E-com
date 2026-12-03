export type LoyaltyTier = "SILVER" | "GOLD" | "PLATINUM";

export const loyaltyTiers: Record<
  LoyaltyTier,
  { label: string; threshold: number; next: LoyaltyTier | null; color: string }
> = {
  SILVER: { label: "Silver", threshold: 0, next: "GOLD", color: "text-slate-500" },
  GOLD: { label: "Gold", threshold: 1000, next: "PLATINUM", color: "text-amber-600" },
  PLATINUM: { label: "Platinum", threshold: 5000, next: null, color: "text-violet-600" },
};

export function nextTierProgress(points: number, tier: LoyaltyTier) {
  const current = loyaltyTiers[tier];
  if (!current.next) {
    return { progress: 100, remaining: 0, nextLabel: null as string | null };
  }
  const next = loyaltyTiers[current.next];
  const span = next.threshold - current.threshold;
  const earned = Math.max(0, points - current.threshold);
  const progress = Math.min(100, Math.round((earned / span) * 100));
  return {
    progress,
    remaining: Math.max(0, next.threshold - points),
    nextLabel: next.label,
  };
}

export const loyaltyPerks = [
  { tier: "Silver" as const, perks: ["Free shipping over ₹999", "Early access to drops", "Birthday reward"] },
  { tier: "Gold" as const, perks: ["Everything in Silver", "Free express shipping", "Priority support", "2x points weekends"] },
  { tier: "Platinum" as const, perks: ["Everything in Gold", "Free returns", "Private sale access", "Concierge styling"] },
];

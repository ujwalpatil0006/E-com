import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Sparkles, Star } from "lucide-react";

import { LoyaltyProgress } from "@/components/account/loyalty-progress";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/lib/guards";
import { loyaltyPerks, loyaltyTiers, type LoyaltyTier } from "@/lib/loyalty";
import { cn } from "@/lib/utils";
import {
  getAccountProfile,
  getLoyaltyTransactions,
} from "@/server/repositories/account";

export const metadata: Metadata = {
  title: "Loyalty",
  description: "Your VELORA Circle rewards.",
};

const transactionLabels: Record<string, string> = {
  EARNED: "Earned",
  REDEEMED: "Redeemed",
  ADJUSTED: "Adjusted",
  BONUS: "Bonus",
};

export default async function LoyaltyPage() {
  const user = await requireUser("/account/loyalty");
  const [profile, transactions] = await Promise.all([
    getAccountProfile(user.id),
    getLoyaltyTransactions(user.id, 30),
  ]);

  const tier = (profile?.loyaltyTier ?? "SILVER") as LoyaltyTier;

  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-[0.62rem] tracking-[0.22em] text-primary uppercase">
          VELORA Circle
        </p>
        <h1 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Loyalty & rewards
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Earn 1 point for every ₹100 you spend. Points unlock higher tiers and better perks.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <LoyaltyProgress points={profile?.loyaltyPoints ?? 0} tier={tier} />
        <div className="rounded-xl border border-border bg-white p-5">
          <div className="flex items-center gap-1.5 text-[0.62rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            <Star className="size-3.5 text-primary" /> Your tier
          </div>
          <p className="mt-2 font-heading text-2xl font-semibold text-ink">
            {loyaltyTiers[tier].label}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {loyaltyTiers[tier].next
              ? `Spend more to reach ${loyaltyTiers[loyaltyTiers[tier].next!].label}.`
              : "You're at the top of the Circle. Thank you for being with us."}
          </p>
          <div className="mt-3 flex items-center gap-1.5 text-[0.65rem] text-muted-foreground">
            <Sparkles className="size-3.5 text-primary" />
            Points are added automatically after each order is confirmed.
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {loyaltyPerks.map((entry) => {
          const active = entry.tier.toLowerCase() === tier.toLowerCase();
          return (
            <div
              key={entry.tier}
              className={cn(
                "rounded-xl border bg-white p-4",
                active ? "border-primary/40" : "border-border",
              )}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-sm font-semibold text-ink">
                  {entry.tier}
                </h2>
                {active ? (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[0.55rem] font-semibold text-primary">
                    Your tier
                  </span>
                ) : null}
              </div>
              <ul className="mt-2.5 space-y-1.5">
                {entry.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-1.5 text-[0.68rem] text-muted-foreground">
                    <Check className="mt-0.5 size-3 shrink-0 text-emerald-600" />
                    {perk}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <section className="rounded-xl border border-border bg-white">
        <div className="flex items-center justify-between border-b border-border p-4">
          <h2 className="font-heading text-base font-semibold text-ink">Points activity</h2>
          <Button
            variant="outline"
            className="h-8 gap-1.5 px-3 text-xs"
            render={
              <Link href="/shop">
                Earn more
                <ArrowRight className="size-3.5" />
              </Link>
            }
          />
        </div>

        {transactions.length ? (
          <div className="divide-y divide-border">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center gap-3 p-4">
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full",
                    transaction.points >= 0
                      ? "bg-emerald-500/10 text-emerald-600"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  <Sparkles className="size-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-ink">
                    {transactionLabels[transaction.type] ?? transaction.type}
                  </p>
                  <p className="line-clamp-1 text-[0.65rem] text-muted-foreground">
                    {transaction.description}
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className={cn(
                      "text-sm font-semibold",
                      transaction.points >= 0 ? "text-emerald-600" : "text-muted-foreground",
                    )}
                  >
                    {transaction.points >= 0 ? "+" : ""}
                    {transaction.points}
                  </p>
                  <p className="text-[0.6rem] text-muted-foreground">
                    {formatDate(transaction.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <Sparkles className="size-6 text-muted-foreground" />
            <p className="mt-2 text-sm font-medium text-ink">No points activity yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Your first order will start earning points instantly.
            </p>
            <Button
              className="mt-4 h-9 px-4 text-xs"
              render={<Link href="/shop">Shop the collection</Link>}
            />
          </div>
        )}
      </section>

      <p className="text-center text-[0.62rem] text-muted-foreground">
        Points are earned on confirmed orders and are non-transferable.
      </p>
    </div>
  );
}

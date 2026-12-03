import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";

import { AccountNav } from "@/components/account/account-nav";
import { AccountSignOut } from "@/components/account/account-signout";
import { requireUser } from "@/lib/guards";
import { loyaltyTiers, type LoyaltyTier } from "@/lib/loyalty";
import {
  getAccountProfile,
  getUnreadNotificationCount,
} from "@/server/repositories/account";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const sessionUser = await requireUser("/account");
  const [profile, unreadCount] = await Promise.all([
    getAccountProfile(sessionUser.id),
    getUnreadNotificationCount(sessionUser.id),
  ]);

  const name = profile?.name ?? sessionUser.name ?? "VELORA member";
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-4 lg:sticky lg:top-32 lg:self-start">
          <div className="relative overflow-hidden rounded-xl bg-ink p-5 text-white">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-70"
              style={{
                background:
                  "radial-gradient(circle at 85% 10%, rgba(102,88,245,0.55), transparent 50%), radial-gradient(circle at 10% 90%, rgba(82,214,216,0.25), transparent 45%)",
              }}
            />
            <div className="relative">
              <span className="grid size-11 place-items-center rounded-full bg-white/10 text-sm font-semibold ring-1 ring-white/20">
                {initials || "V"}
              </span>
              <p className="mt-3 truncate font-heading text-base font-semibold">{name}</p>
              <p className="truncate text-[0.68rem] text-white/50">{profile?.email}</p>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[0.58rem] font-semibold tracking-wide uppercase">
                  {loyaltyTiers[(profile?.loyaltyTier ?? "SILVER") as LoyaltyTier].label}
                </span>
                <span className="text-[0.62rem] text-white/50">
                  {(profile?.loyaltyPoints ?? 0).toLocaleString("en-IN")} pts
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-white p-2">
            <AccountNav unreadCount={unreadCount} />
            <div className="my-1 border-t border-border" />
            {profile?.role === "ADMIN" ? (
              <Link
                href="/admin"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
              >
                <ShieldCheck className="size-4" />
                Admin studio
                <ArrowUpRight className="ml-auto size-3.5" />
              </Link>
            ) : null}
            <AccountSignOut />
          </div>

          <p className="hidden px-1 text-[0.62rem] leading-relaxed text-muted-foreground lg:block">
            Need a hand? Reach us at{" "}
            <a href="mailto:care@velora.shop" className="text-ink underline underline-offset-2">
              care@velora.shop
            </a>
          </p>
        </aside>

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}

import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";

import { AccountNav } from "@/components/account/account-nav";
import { AccountSignOut } from "@/components/account/account-signout";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/lib/guards";
import { loyaltyTiers, type LoyaltyTier } from "@/lib/loyalty";
import { getAccountProfile, getUnreadNotificationCount } from "@/server/repositories/account";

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
    <div className="container-page py-10 lg:py-14">
      <div className="grid gap-10 lg:grid-cols-[248px_1fr] lg:gap-14">
        <aside className="space-y-5 lg:sticky lg:top-32 lg:self-start">
          <div className="bg-ink p-5 text-ivory">
            <span className="grid size-11 place-items-center rounded-full border border-ivory/25 text-[0.7rem] tracking-[0.1em]">
              {initials || "V"}
            </span>
            <p className="mt-4 truncate font-heading text-xl leading-tight">{name}</p>
            <p className="truncate text-[0.65rem] text-ivory/50">{profile?.email}</p>
            {profile?.createdAt ? (
              <p className="mt-1 text-[0.58rem] tracking-[0.05em] text-ivory/35">
                Member since {formatDate(profile.createdAt)}
              </p>
            ) : null}
            <div className="mt-4 flex items-center justify-between gap-2 border-t border-ivory/15 pt-3">
              <span className="text-[0.55rem] tracking-[0.2em] uppercase">
                {loyaltyTiers[(profile?.loyaltyTier ?? "SILVER") as LoyaltyTier].label}
              </span>
              <span className="text-[0.6rem] tabular-nums text-ivory/60">
                {(profile?.loyaltyPoints ?? 0).toLocaleString("en-IN")} pts
              </span>
            </div>
          </div>

          <div className="border border-ink/10 p-2">
            <AccountNav unreadCount={unreadCount} />
            <div className="my-2 h-px bg-ink/10" />
            {profile?.role === "ADMIN" ? (
              <Link
                href="/admin"
                className="flex items-center gap-2 px-3 py-2 text-[0.68rem] tracking-[0.12em] text-ink uppercase transition-opacity hover:opacity-60"
              >
                <ShieldCheck className="size-3.5 stroke-[1.4]" />
                Admin studio
                <ArrowUpRight className="ml-auto size-3.5" />
              </Link>
            ) : null}
            <AccountSignOut />
          </div>

          <p className="hidden px-1 text-[0.65rem] leading-relaxed text-stone lg:block">
            Need a hand?{" "}
            <a href="mailto:care@velora.shop" className="link-underline text-ink">
              care@velora.shop
            </a>
          </p>
        </aside>

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}

import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";

import { AccountSignOut } from "@/components/account/account-signout";
import { AdminNav } from "@/components/admin/admin-nav";
import { Logo } from "@/components/shared/logo";
import { requireAdmin } from "@/lib/guards";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const initials = (user.name ?? "Admin")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#f5f5f8]">
      <header className="sticky top-0 z-30 border-b border-border bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1500px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo markClassName="size-8" />
            <span className="hidden items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-[0.55rem] font-semibold tracking-[0.12em] text-white uppercase sm:flex">
              <ShieldCheck className="size-2.5" />
              Admin
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hidden items-center gap-1 rounded-md px-2 py-1 text-[0.68rem] font-medium text-muted-foreground hover:bg-muted hover:text-ink sm:flex"
            >
              Storefront
              <ArrowUpRight className="size-3" />
            </Link>
            <Link
              href="/account"
              className="flex items-center gap-2 rounded-full border border-border bg-white py-1 pr-3 pl-1 hover:border-primary/40"
            >
              <span className="grid size-7 place-items-center rounded-full bg-primary/10 text-[0.6rem] font-semibold text-primary">
                {initials}
              </span>
              <span className="hidden text-[0.68rem] font-medium text-ink sm:block">
                {user.name ?? "Admin"}
              </span>
            </Link>
            <div className="hidden sm:block">
              <AccountSignOut />
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-6 px-4 py-5 sm:px-6 md:grid-cols-[220px_1fr]">
        <aside className="md:sticky md:top-20 md:self-start">
          <div className="rounded-xl border border-border bg-white p-2">
            <AdminNav />
          </div>
          <div className="mt-2 rounded-xl border border-border bg-white p-3 sm:hidden">
            <AccountSignOut />
          </div>
        </aside>
        <main className="min-w-0 pb-10">{children}</main>
      </div>
    </div>
  );
}

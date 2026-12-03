import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";

import { formatCurrency, formatDate } from "@/lib/format";
import { requireAdmin } from "@/lib/guards";
import { cn } from "@/lib/utils";
import { getAdminCustomers } from "@/server/repositories/admin";

export const metadata: Metadata = {
  title: "Customers",
  description: "VELORA customer directory.",
};

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const q = params.q?.trim() || undefined;
  const page = Math.max(1, Number(params.page) || 1);
  const { customers, total, pageCount } = await getAdminCustomers({ q, page });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[0.62rem] tracking-[0.22em] text-primary uppercase">
            Community
          </p>
          <h1 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-ink">
            Customers
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {total.toLocaleString("en-IN")} registered customers
          </p>
        </div>
        <form method="get" className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Name, email or phone"
              className="h-9 w-60 rounded-lg border border-border bg-white pr-3 pl-8 text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>
          <button
            type="submit"
            className="h-9 rounded-lg bg-ink px-3 text-xs font-medium text-white hover:bg-ink/90"
          >
            Search
          </button>
        </form>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-border bg-muted/30 text-[0.6rem] font-medium tracking-[0.08em] text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-2.5">Customer</th>
                <th className="px-4 py-2.5">Tier</th>
                <th className="px-4 py-2.5">Orders</th>
                <th className="px-4 py-2.5">Spent</th>
                <th className="px-4 py-2.5">Joined</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.map((customer) => {
                return (
                  <tr key={customer.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{customer.name ?? "Unnamed"}</p>
                      <p className="text-[0.62rem] text-muted-foreground">{customer.email}</p>
                      {customer.phone ? (
                        <p className="text-[0.6rem] text-muted-foreground">{customer.phone}</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-full border px-1.5 py-0.5 text-[0.55rem] font-medium",
                          customer.loyaltyTier === "PLATINUM"
                            ? "border-cyan-500/20 bg-cyan-500/10 text-cyan-700"
                            : customer.loyaltyTier === "GOLD"
                              ? "border-amber-500/20 bg-amber-500/10 text-amber-700"
                              : "border-border bg-muted text-muted-foreground",
                        )}
                      >
                        {customer.loyaltyTier.toLowerCase()}
                      </span>
                      <p className="mt-0.5 text-[0.58rem] text-muted-foreground">
                        {customer.loyaltyPoints} pts
                      </p>
                    </td>
                    <td className="px-4 py-3 text-ink">{customer._count.orders}</td>
                    <td className="px-4 py-3 font-medium text-ink">{formatCurrency(customer.spent)}</td>
                    <td className="px-4 py-3 text-[0.62rem] text-muted-foreground">
                      {formatDate(customer.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/orders?q=${encodeURIComponent(customer.email)}`}
                        className="text-[0.65rem] font-medium text-primary hover:underline"
                      >
                        Orders
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!customers.length ? (
          <div className="px-4 py-16 text-center">
            <p className="text-sm font-medium text-ink">No customers found</p>
            <p className="mt-1 text-xs text-muted-foreground">Try another search.</p>
          </div>
        ) : null}
      </div>

      {pageCount > 1 ? (
        <Pagination page={page} pageCount={pageCount} q={q} />
      ) : null}
    </div>
  );
}

function Pagination({
  page,
  pageCount,
  q,
}: {
  page: number;
  pageCount: number;
  q?: string;
}) {
  function href(next: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    params.set("page", String(next));
    return `/admin/customers?${params.toString()}`;
  }

  return (
    <div className="flex items-center justify-between">
      <p className="text-[0.65rem] text-muted-foreground">
        Page {page} of {pageCount}
      </p>
      <div className="flex gap-1">
        <Link
          href={href(Math.max(1, page - 1))}
          className={cn(
            "grid size-7 place-items-center rounded-md border border-border bg-white",
            page === 1 && "pointer-events-none opacity-40",
          )}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-3.5" />
        </Link>
        <Link
          href={href(Math.min(pageCount, page + 1))}
          className={cn(
            "grid size-7 place-items-center rounded-md border border-border bg-white",
            page === pageCount && "pointer-events-none opacity-40",
          )}
          aria-label="Next page"
        >
          <ChevronRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}

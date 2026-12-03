import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";

import { OrderStatusBadge } from "@/components/account/order-status-badge";
import { formatCurrency, formatDate } from "@/lib/format";
import { requireAdmin } from "@/lib/guards";
import { cn } from "@/lib/utils";
import { getAdminOrders } from "@/server/repositories/admin";

export const metadata: Metadata = {
  title: "Admin orders",
  description: "Manage VELORA orders.",
};

const statuses = [
  "all",
  "PENDING_PAYMENT",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const status =
    params.status && statuses.includes(params.status) ? params.status : "all";
  const q = params.q?.trim() || undefined;
  const page = Math.max(1, Number(params.page) || 1);

  const { orders, total, pageCount } = await getAdminOrders({ status, q, page });

  function pageHref(next: number) {
    const query = new URLSearchParams();
    if (status !== "all") query.set("status", status);
    if (q) query.set("q", q);
    query.set("page", String(next));
    return `/admin/orders?${query.toString()}`;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[0.62rem] tracking-[0.22em] text-primary uppercase">
            Fulfilment
          </p>
          <h1 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-ink">
            Orders
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {total.toLocaleString("en-IN")} orders across all statuses
          </p>
        </div>
        <form method="get" className="flex items-center gap-2">
          {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
          <div className="relative">
            <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Order #, email or name"
              className="h-9 w-56 rounded-lg border border-border bg-white pr-3 pl-8 text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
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

      <div className="flex gap-1 overflow-x-auto rounded-lg border border-border bg-white p-1">
        {statuses.map((entry) => (
          <Link
            key={entry}
            href={`/admin/orders${entry === "all" ? "" : `?status=${entry}`}${q ? `${entry === "all" ? "?" : "&"}q=${encodeURIComponent(q)}` : ""}`}
            className={cn(
              "rounded-md px-2.5 py-1.5 text-[0.65rem] font-medium whitespace-nowrap transition-colors",
              status === entry
                ? "bg-ink text-white"
                : "text-muted-foreground hover:bg-muted hover:text-ink",
            )}
          >
            {entry === "all" ? "All" : entry.replaceAll("_", " ").toLowerCase()}
          </Link>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-xs">
            <thead className="border-b border-border bg-muted/30 text-[0.6rem] font-medium tracking-[0.08em] text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-2.5">Order</th>
                <th className="px-4 py-2.5">Customer</th>
                <th className="px-4 py-2.5">Items</th>
                <th className="px-4 py-2.5">Payment</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Total</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-muted/20">
                  <td className="px-4 py-3">
                    <p className="font-mono font-medium text-ink">{order.orderNumber}</p>
                    <p className="text-[0.6rem] text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{order.user.name ?? "Guest"}</p>
                    <p className="text-[0.6rem] text-muted-foreground">{order.user.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-2">
                        {order.items.slice(0, 2).map((item) => (
                          <div
                            key={item.id}
                            className="relative size-7 overflow-hidden rounded border border-white bg-muted"
                          >
                            {item.image ? (
                              <Image
                                src={item.image}
                                alt={item.productName}
                                fill
                                sizes="28px"
                                className="object-cover"
                              />
                            ) : null}
                          </div>
                        ))}
                      </div>
                      <span className="text-[0.62rem] text-muted-foreground">
                        {order.items.reduce((sum, item) => sum + item.quantity, 0)} units
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="capitalize text-ink">{order.paymentMethod.toLowerCase()}</p>
                    <p className="text-[0.6rem] text-muted-foreground">
                      {order.paymentStatus.toLowerCase()}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-ink">
                    {formatCurrency(order.total)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/orders/${order.orderNumber}`}
                      className="text-[0.65rem] font-medium text-primary hover:underline"
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!orders.length ? (
          <div className="px-4 py-16 text-center">
            <p className="text-sm font-medium text-ink">No orders found</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Try another filter or search term.
            </p>
          </div>
        ) : null}
      </div>

      {pageCount > 1 ? (
        <div className="flex items-center justify-between">
          <p className="text-[0.65rem] text-muted-foreground">
            Page {page} of {pageCount}
          </p>
          <div className="flex gap-1">
            <Link
              href={pageHref(Math.max(1, page - 1))}
              className={cn(
                "grid size-7 place-items-center rounded-md border border-border bg-white",
                page === 1 && "pointer-events-none opacity-40",
              )}
              aria-label="Previous page"
            >
              <ChevronLeft className="size-3.5" />
            </Link>
            <Link
              href={pageHref(Math.min(pageCount, page + 1))}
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
      ) : null}
    </div>
  );
}

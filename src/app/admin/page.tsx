import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  IndianRupee,
  Package,
  RotateCcw,
  TrendingUp,
  Users,
  AlertTriangle,
} from "lucide-react";

import { OrderStatusBadge } from "@/components/account/order-status-badge";
import { formatCurrency, formatDate } from "@/lib/format";
import { requireAdmin } from "@/lib/guards";
import { cn } from "@/lib/utils";
import {
  getAdminStats,
  getLowStockVariants,
  getRecentAdminOrders,
  getRevenueSeries,
  getTopProducts,
} from "@/server/repositories/admin";

export const metadata: Metadata = {
  title: "Admin overview",
  description: "VELORA admin dashboard.",
};

export default async function AdminOverviewPage() {
  await requireAdmin();

  const [stats, series, topProducts, recentOrders, lowStock] = await Promise.all([
    getAdminStats(),
    getRevenueSeries(14),
    getTopProducts(5),
    getRecentAdminOrders(6),
    getLowStockVariants(5),
  ]);

  const maxRevenue = Math.max(1, ...series.map((point) => point.revenue));
  const totalSeriesRevenue = series.reduce((sum, point) => sum + point.revenue, 0);

  const cards = [
    {
      label: "Revenue",
      value: formatCurrency(stats.revenue),
      hint: "Paid, net of cancellations",
      icon: IndianRupee,
      tone: "text-emerald-600 bg-emerald-500/10",
    },
    {
      label: "Orders this month",
      value: stats.ordersMonth.toLocaleString("en-IN"),
      hint: `${stats.ordersToday} today · ${stats.ordersWeek} this week`,
      icon: Package,
      tone: "text-primary bg-primary/10",
    },
    {
      label: "Customers",
      value: stats.customers.toLocaleString("en-IN"),
      hint: "Registered shoppers",
      icon: Users,
      tone: "text-blue-600 bg-blue-500/10",
    },
    {
      label: "Active products",
      value: stats.activeProducts.toLocaleString("en-IN"),
      hint: `${stats.lowStock} variants low on stock`,
      icon: Boxes,
      tone: "text-violet-600 bg-violet-500/10",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[0.62rem] tracking-[0.22em] text-primary uppercase">
            Command centre
          </p>
          <h1 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Good to see you.
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Here&apos;s how VELORA is performing today.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/orders"
            className="flex items-center gap-1.5 rounded-lg border border-border bg-white px-3 py-2 text-xs font-medium text-ink hover:border-primary/40"
          >
            Manage orders
            <ArrowUpRight className="size-3.5" />
          </Link>
          <Link
            href="/admin/products/new"
            className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-white hover:bg-primary/90"
          >
            New product
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-xl border border-border bg-white p-4">
              <div className="flex items-center justify-between">
                <span className={cn("grid size-8 place-items-center rounded-md", card.tone)}>
                  <Icon className="size-4" />
                </span>
              </div>
              <p className="mt-3 font-heading text-xl font-semibold text-ink sm:text-2xl">
                {card.value}
              </p>
              <p className="text-xs font-medium text-ink">{card.label}</p>
              <p className="mt-0.5 text-[0.6rem] text-muted-foreground">{card.hint}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Link
          href="/admin/orders?status=CONFIRMED"
          className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3"
        >
          <div>
            <p className="text-[0.62rem] font-medium tracking-[0.1em] text-amber-700 uppercase">
              Pending fulfilment
            </p>
            <p className="mt-0.5 font-heading text-lg font-semibold text-ink">
              {stats.pendingFulfilment}
            </p>
          </div>
          <ArrowRight className="size-4 text-amber-700" />
        </Link>
        <Link
          href="/admin/returns"
          className="flex items-center justify-between rounded-xl border border-primary/20 bg-primary/5 px-4 py-3"
        >
          <div>
            <p className="text-[0.62rem] font-medium tracking-[0.1em] text-primary uppercase">
              Open returns
            </p>
            <p className="mt-0.5 font-heading text-lg font-semibold text-ink">
              {stats.openReturns}
            </p>
          </div>
          <RotateCcw className="size-4 text-primary" />
        </Link>
        <Link
          href="/admin/products"
          className="flex items-center justify-between rounded-xl border border-rose-500/20 bg-rose-500/5 px-4 py-3"
        >
          <div>
            <p className="text-[0.62rem] font-medium tracking-[0.1em] text-rose-700 uppercase">
              Low stock variants
            </p>
            <p className="mt-0.5 font-heading text-lg font-semibold text-ink">
              {stats.lowStock}
            </p>
          </div>
          <AlertTriangle className="size-4 text-rose-700" />
        </Link>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <section className="rounded-xl border border-border bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading text-base font-semibold text-ink">Revenue trend</h2>
              <p className="text-[0.65rem] text-muted-foreground">Last 14 days</p>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-1 text-[0.62rem] font-medium text-emerald-700">
              <TrendingUp className="size-3" />
              {formatCurrency(totalSeriesRevenue)}
            </div>
          </div>

          <div className="mt-6 flex h-40 items-end gap-1.5">
            {series.map((point) => {
              const height = Math.max(3, Math.round((point.revenue / maxRevenue) * 100));
              return (
                <div
                  key={point.date}
                  className="group relative flex flex-1 flex-col items-center justify-end"
                  title={`${point.date}: ${formatCurrency(point.revenue)}`}
                >
                  <div
                    className="w-full rounded-t bg-gradient-to-t from-primary/30 to-primary transition-all group-hover:from-primary/50"
                    style={{ height: `${height}%` }}
                  />
                  <span className="mt-1.5 hidden text-[0.5rem] text-muted-foreground sm:block">
                    {new Date(point.date).getDate()}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold text-ink">Top products</h2>
            <Link href="/admin/products" className="text-[0.62rem] font-medium text-primary hover:underline">
              All products
            </Link>
          </div>
          <div className="mt-3 space-y-3">
            {topProducts.length ? (
              topProducts.map((product, index) => (
                <div key={product.productId} className="flex items-center gap-3">
                  <span className="w-3 text-[0.62rem] font-semibold text-muted-foreground">
                    {index + 1}
                  </span>
                  <div className="relative size-9 shrink-0 overflow-hidden rounded-md bg-muted">
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-[0.68rem] font-medium text-ink">
                      {product.name}
                    </p>
                    <p className="text-[0.6rem] text-muted-foreground">
                      {product.units} sold
                    </p>
                  </div>
                  <span className="text-[0.68rem] font-medium text-ink">
                    {formatCurrency(product.revenue)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground">No sales data yet.</p>
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <section className="overflow-hidden rounded-xl border border-border bg-white">
          <div className="flex items-center justify-between border-b border-border p-4">
            <h2 className="font-heading text-base font-semibold text-ink">Recent orders</h2>
            <Link
              href="/admin/orders"
              className="flex items-center gap-1 text-[0.62rem] font-medium text-primary hover:underline"
            >
              View all <ArrowRight className="size-3" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {recentOrders.map((order) => (
              <Link
                key={order.id}
                href={`/admin/orders/${order.orderNumber}`}
                className="flex items-center gap-3 p-3.5 hover:bg-muted/30"
              >
                <div className="flex shrink-0 -space-x-2">
                  {order.items.slice(0, 2).map((item) => (
                    <div
                      key={item.id}
                      className="relative size-9 overflow-hidden rounded-md border-2 border-white bg-muted"
                    >
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.productName}
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[0.68rem] font-medium text-ink">
                    {order.orderNumber}
                  </p>
                  <p className="truncate text-[0.62rem] text-muted-foreground">
                    {order.user.name ?? order.user.email} · {formatDate(order.createdAt)}
                  </p>
                </div>
                <OrderStatusBadge status={order.status} />
                <span className="w-20 text-right text-[0.68rem] font-medium text-ink">
                  {formatCurrency(order.total)}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold text-ink">Low stock</h2>
            <AlertTriangle className="size-4 text-rose-500" />
          </div>
          <div className="mt-3 space-y-2.5">
            {lowStock.length ? (
              lowStock.map((variant) => (
                <Link
                  key={variant.id}
                  href={`/admin/products/${variant.product.id}`}
                  className="flex items-center gap-2.5 rounded-md p-1 hover:bg-muted/40"
                >
                  <div className="relative size-8 shrink-0 overflow-hidden rounded bg-muted">
                    {variant.product.images[0]?.url ? (
                      <Image
                        src={variant.product.images[0].url}
                        alt={variant.product.name}
                        fill
                        sizes="32px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-[0.65rem] font-medium text-ink">
                      {variant.product.name}
                    </p>
                    <p className="text-[0.58rem] text-muted-foreground">
                      {[variant.color, variant.size].filter(Boolean).join(" · ") || variant.sku}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[0.55rem] font-semibold",
                      variant.stock === 0
                        ? "bg-rose-500/10 text-rose-700"
                        : "bg-amber-500/10 text-amber-700",
                    )}
                  >
                    {variant.stock}
                  </span>
                </Link>
              ))
            ) : (
              <p className="text-xs text-muted-foreground">Stock levels look healthy.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

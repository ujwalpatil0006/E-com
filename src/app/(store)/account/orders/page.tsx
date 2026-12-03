import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Package } from "lucide-react";

import { OrderStatusBadge } from "@/components/account/order-status-badge";
import { ReorderButton, type ReorderItem } from "@/components/account/reorder-button";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/format";
import { requireUser } from "@/lib/guards";
import { cn } from "@/lib/utils";
import {
  getOrderStatusCounts,
  getOrdersPage,
} from "@/server/repositories/account";

export const metadata: Metadata = {
  title: "Orders",
  description: "Track and manage your VELORA orders.",
};

const tabs = [
  { value: "all", label: "All" },
  { value: "active", label: "In progress" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const activeStatuses = ["CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY"];

const statusStep: Record<string, number> = {
  CONFIRMED: 1,
  PROCESSING: 2,
  SHIPPED: 3,
  OUT_FOR_DELIVERY: 4,
  DELIVERED: 5,
};

export default async function AccountOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await requireUser("/account/orders");
  const params = await searchParams;
  const status = tabs.some((tab) => tab.value === params.status) ? params.status : "all";

  const [orders, counts] = await Promise.all([
    getOrdersPage(user.id, status),
    getOrderStatusCounts(user.id),
  ]);

  const countFor = (...statuses: string[]) =>
    counts
      .filter((entry) => statuses.includes(entry.status))
      .reduce((sum, entry) => sum + entry._count._all, 0);

  const totals = {
    all: counts.reduce((sum, entry) => sum + entry._count._all, 0),
    active: countFor("CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY"),
    delivered: countFor("DELIVERED"),
    cancelled: countFor("CANCELLED", "RETURNED"),
  } as Record<string, number>;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-6">
        <div>
          <p className="eyebrow text-stone">Your wardrobe</p>
          <h1 className="display-md mt-3">Orders</h1>
          <p className="mt-2 text-sm text-stone">
            {totals.all
              ? `${totals.all} ${totals.all === 1 ? "order" : "orders"} placed with VELORA.`
              : "Nothing placed yet — the collection is waiting."}
          </p>
        </div>
        <div className="flex items-end gap-6 sm:gap-8">
          {[
            { label: "In transit", value: totals.active },
            { label: "Delivered", value: totals.delivered },
          ].map((figure) => (
            <div key={figure.label} className="text-right">
              <p className="font-heading text-2xl leading-none text-ink tabular-nums">
                {String(figure.value).padStart(2, "0")}
              </p>
              <p className="mt-1.5 text-[0.58rem] tracking-[0.22em] text-stone uppercase">
                {figure.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      <nav className="flex flex-wrap gap-x-7 gap-y-2 border-b border-ink/10">
        {tabs.map((tab) => {
          const href =
            tab.value === "all" ? "/account/orders" : `/account/orders?status=${tab.value}`;
          const isActive = status === tab.value;
          return (
            <Link
              key={tab.value}
              href={href}
              className={cn(
                "relative -mb-px flex items-baseline gap-1.5 pb-3 text-[0.7rem] tracking-[0.18em] uppercase transition-colors",
                isActive ? "text-ink" : "text-stone hover:text-ink",
              )}
            >
              {tab.label}
              <span className="font-mono text-[0.6rem] tabular-nums text-stone/70">
                {totals[tab.value]}
              </span>
              <span
                className={cn(
                  "absolute inset-x-0 -bottom-px h-px bg-ink transition-opacity",
                  isActive ? "opacity-100" : "opacity-0",
                )}
              />
            </Link>
          );
        })}
      </nav>

      {orders.length ? (
        <div className="space-y-6">
          {orders.map((order) => {
            const reorderItems = order.items
              .map((item) => {
                if (!item.variantId) return null;
                return {
                  productId: item.productId,
                  variantId: item.variantId,
                  slug: item.product.slug,
                  name: item.productName,
                  brand: item.product.brand.name,
                  image: item.image ?? "",
                  variantLabel: item.variantLabel ?? "",
                  price: item.unitPrice,
                  compareAtPrice: item.product.compareAtPrice,
                  maxStock: item.variant?.stock ?? 0,
                  quantity: item.quantity,
                } satisfies ReorderItem;
              })
              .filter((item): item is ReorderItem => item !== null);

            const placed = new Date(order.placedAt ?? order.createdAt);
            const eta = new Date(placed.getTime() + 4 * 86_400_000);
            const units = order.items.reduce((sum, item) => sum + item.quantity, 0);
            const inProgress = activeStatuses.includes(order.status);
            const step = statusStep[order.status] ?? 0;
            const visibleItems = order.items.slice(0, 2);
            const hiddenCount = order.items.length - visibleItems.length;

            return (
              <article key={order.id} className="border border-ink/10 bg-card">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-5 py-3.5">
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span className="font-mono text-[0.68rem] tracking-[0.06em] text-ink">
                      {order.orderNumber}
                    </span>
                    <span className="text-[0.65rem] text-stone">
                      {formatDate(order.createdAt)} · {units} {units === 1 ? "piece" : "pieces"}
                    </span>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                <div className="grid gap-5 px-5 py-5 lg:grid-cols-[1fr_215px]">
                  <div className="min-w-0 space-y-4">
                    {visibleItems.map((item) => (
                      <div key={item.id} className="flex items-center gap-4">
                        <div className="relative size-16 shrink-0 overflow-hidden bg-muted">
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.productName}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[0.58rem] tracking-[0.2em] text-stone uppercase">
                            {item.product.brand.name}
                          </p>
                          <Link
                            href={`/product/${item.product.slug}`}
                            className="mt-0.5 line-clamp-1 font-heading text-[0.98rem] text-ink hover:opacity-70"
                          >
                            {item.productName}
                          </Link>
                          <p className="mt-0.5 text-[0.68rem] text-stone">
                            {[item.variantLabel, `Qty ${item.quantity}`]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        </div>
                        <p className="shrink-0 text-xs text-ink tabular-nums">
                          {formatCurrency(item.total)}
                        </p>
                      </div>
                    ))}
                    {hiddenCount > 0 ? (
                      <p className="text-[0.65rem] text-stone">
                        + {hiddenCount} more {hiddenCount === 1 ? "piece" : "pieces"}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-col justify-between gap-4 border-t border-ink/10 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                    <div>
                      <p className="text-[0.58rem] tracking-[0.2em] text-stone uppercase">Total</p>
                      <p className="mt-1 font-heading text-xl text-ink tabular-nums">
                        {formatCurrency(order.total)}
                      </p>
                      <p className="mt-1 text-[0.62rem] text-stone">
                        {order.paymentStatus === "PAID"
                          ? "Paid"
                          : order.paymentMethod === "COD"
                            ? "Cash on delivery"
                            : "Payment pending"}
                        {order.address ? ` · ${order.address.city}` : ""}
                      </p>
                    </div>

                    {inProgress ? (
                      <div>
                        <div className="flex items-center justify-between text-[0.55rem] tracking-[0.16em] text-stone uppercase">
                          <span>Arrives</span>
                          <span className="text-ink">{formatDate(eta)}</span>
                        </div>
                        <div className="mt-2 flex gap-1" aria-hidden>
                          {[1, 2, 3, 4, 5].map((index) => (
                            <span
                              key={index}
                              className={cn(
                                "h-0.5 flex-1",
                                index <= step ? "bg-ink" : "bg-ink/15",
                              )}
                            />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-[0.6rem] text-stone">
                        {order.status === "DELIVERED" ? "Delivered" : "Closed"}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 bg-muted/20 px-5 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {reorderItems.length ? <ReorderButton items={reorderItems} /> : null}
                    <Button
                      variant="outline"
                      className="h-8 gap-1.5 px-3 text-[0.65rem] tracking-[0.12em] uppercase"
                      render={
                        <Link href={`/account/orders/${order.orderNumber}`}>
                          View order
                          <ArrowRight className="size-3.5" />
                        </Link>
                      }
                    />
                  </div>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1 text-[0.6rem] tracking-[0.16em] text-stone uppercase transition-colors hover:text-ink"
                  >
                    Need help
                    <ArrowUpRight className="size-3" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center border border-dashed border-ink/15 px-6 py-20 text-center">
          <span className="grid size-12 place-items-center rounded-full border border-ink/15">
            <Package className="size-5 text-stone" />
          </span>
          <h2 className="mt-5 font-heading text-xl text-ink">
            {status === "all" ? "No orders yet" : `No ${status} orders`}
          </h2>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-stone">
            {status === "all"
              ? "When you place an order it will appear here, with tracking from the atelier to your door."
              : "Try another filter, or explore the collection for something new."}
          </p>
          <Button
            className="mt-6 h-10 px-5 text-[0.65rem] tracking-[0.16em] uppercase"
            render={<Link href="/shop">Explore the collection</Link>}
          />
        </div>
      )}
    </div>
  );
}

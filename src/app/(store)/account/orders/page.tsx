import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Package, ShoppingBag } from "lucide-react";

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
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[0.62rem] tracking-[0.22em] text-primary uppercase">
            Your wardrobe
          </p>
          <h1 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Orders
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {totals.all} {totals.all === 1 ? "order" : "orders"} placed with VELORA
          </p>
        </div>
        <Button
          variant="outline"
          className="h-9 gap-2 px-4 text-xs"
          render={
            <Link href="/shop">
              <ShoppingBag className="size-3.5" />
              Shop new arrivals
            </Link>
          }
        />
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-lg border border-border bg-white p-1">
        {tabs.map((tab) => (
          <Link
            key={tab.value}
            href={tab.value === "all" ? "/account/orders" : `/account/orders?status=${tab.value}`}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
              status === tab.value
                ? "bg-ink text-white"
                : "text-muted-foreground hover:bg-muted hover:text-ink",
            )}
          >
            {tab.label}
            <span
              className={cn(
                "rounded-full px-1.5 text-[0.58rem]",
                status === tab.value ? "bg-white/15 text-white" : "bg-muted text-muted-foreground",
              )}
            >
              {totals[tab.value]}
            </span>
          </Link>
        ))}
      </div>

      {orders.length ? (
        <div className="space-y-3">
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

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-xl border border-border bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/20 px-4 py-3">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <div>
                      <p className="text-[0.58rem] font-medium tracking-[0.1em] text-muted-foreground uppercase">
                        Order
                      </p>
                      <p className="font-mono text-xs font-medium text-ink">{order.orderNumber}</p>
                    </div>
                    <div>
                      <p className="text-[0.58rem] font-medium tracking-[0.1em] text-muted-foreground uppercase">
                        Placed
                      </p>
                      <p className="text-xs text-ink">{formatDate(order.createdAt)}</p>
                    </div>
                    <div>
                      <p className="text-[0.58rem] font-medium tracking-[0.1em] text-muted-foreground uppercase">
                        Total
                      </p>
                      <p className="text-xs font-medium text-ink">{formatCurrency(order.total)}</p>
                    </div>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 gap-3">
                    <div className="flex shrink-0 -space-x-3">
                      {order.items.slice(0, 3).map((item) => (
                        <div
                          key={item.id}
                          className="relative size-14 overflow-hidden rounded-lg border-2 border-white bg-muted"
                        >
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.productName}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                      ))}
                      {order.items.length > 3 ? (
                        <div className="grid size-14 place-items-center rounded-lg border-2 border-white bg-muted text-[0.62rem] font-medium text-muted-foreground">
                          +{order.items.length - 3}
                        </div>
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-medium text-ink">
                        {order.items.map((item) => item.productName).join(", ")}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {order.items.reduce((sum, item) => sum + item.quantity, 0)} items ·{" "}
                        {order.paymentStatus === "PAID"
                          ? "Paid"
                          : order.paymentMethod === "COD"
                            ? "Cash on delivery"
                            : "Payment pending"}
                      </p>
                      <p className="mt-1 text-[0.65rem] text-muted-foreground">
                        {order.address ? `Shipping to ${order.address.city}` : "Digital delivery"}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {reorderItems.length ? <ReorderButton items={reorderItems} /> : null}
                    <Button
                      className="h-8 gap-1.5 px-3 text-xs"
                      render={
                        <Link href={`/account/orders/${order.orderNumber}`}>
                          View details
                          <ArrowRight className="size-3.5" />
                        </Link>
                      }
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-muted">
            <Package className="size-6 text-muted-foreground" />
          </span>
          <h2 className="mt-4 font-heading text-lg font-semibold text-ink">
            {status === "all" ? "No orders yet" : `No ${status} orders`}
          </h2>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            {status === "all"
              ? "When you place an order, it will appear here with live tracking."
              : "Try another filter or explore the collection for something new."}
          </p>
          <Button
            className="mt-5 h-9 px-4 text-xs"
            render={<Link href="/shop">Explore the collection</Link>}
          />
        </div>
      )}
    </div>
  );
}

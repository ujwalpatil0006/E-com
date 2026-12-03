import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Heart,
  MapPin,
  Package,
  RotateCcw,
  Sparkles,
  Truck,
} from "lucide-react";

import { LoyaltyProgress } from "@/components/account/loyalty-progress";
import { OrderStatusBadge } from "@/components/account/order-status-badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/format";
import { requireUser } from "@/lib/guards";
import type { LoyaltyTier } from "@/lib/loyalty";
import {
  getAccountProfile,
  getActiveReturnCount,
  getNotifications,
  getOrderStatusCounts,
  getOrdersForUser,
} from "@/server/repositories/account";

export const metadata: Metadata = {
  title: "Account",
  description: "Your VELORA account overview.",
};

export default async function AccountOverviewPage() {
  const user = await requireUser("/account");
  const [profile, counts, orders, notifications, activeReturns] = await Promise.all([
    getAccountProfile(user.id),
    getOrderStatusCounts(user.id),
    getOrdersForUser(user.id, 4),
    getNotifications(user.id, 4),
    getActiveReturnCount(user.id),
  ]);

  const countFor = (...statuses: string[]) =>
    counts
      .filter((entry) => statuses.includes(entry.status))
      .reduce((sum, entry) => sum + entry._count._all, 0);

  const totalOrders = counts.reduce((sum, entry) => sum + entry._count._all, 0);
  const activeOrders = countFor("CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY");
  const delivered = countFor("DELIVERED");

  const stats = [
    {
      label: "Orders",
      value: totalOrders,
      icon: Package,
      href: "/account/orders",
      hint: totalOrders ? "View history" : "Start shopping",
    },
    {
      label: "In progress",
      value: activeOrders,
      icon: Truck,
      href: "/account/orders",
      hint: activeOrders ? "Track deliveries" : "Nothing on the way",
    },
    {
      label: "Delivered",
      value: delivered,
      icon: Package,
      href: "/account/orders",
      hint: "Your collection",
    },
    {
      label: "Wishlist",
      value: profile?._count.wishlist ?? 0,
      icon: Heart,
      href: "/wishlist",
      hint: "Saved pieces",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-xl border border-border bg-white p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[0.62rem] tracking-[0.22em] text-primary uppercase">
              {new Date().toLocaleDateString("en-IN", { weekday: "long" })}
            </p>
            <h1 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Welcome back, {profile?.name?.split(" ")[0] ?? "there"}.
            </h1>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              {activeOrders
                ? `${activeOrders} ${activeOrders === 1 ? "order is" : "orders are"} on the move. Keep an eye on tracking.`
                : "Your next favourite piece is waiting in the new arrivals."}
            </p>
          </div>
          <Button
            variant="outline"
            className="h-9 shrink-0 gap-2 px-4 text-xs"
            render={
              <Link href="/shop">
                Continue shopping
                <ArrowRight className="size-3.5" />
              </Link>
            }
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="group rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/40"
            >
              <div className="flex items-center justify-between">
                <span className="grid size-8 place-items-center rounded-md bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary">
                  <Icon className="size-4" />
                </span>
                <ArrowUpRight className="size-3.5 text-muted-foreground/50 group-hover:text-primary" />
              </div>
              <p className="mt-3 font-heading text-2xl font-semibold text-ink">{stat.value}</p>
              <p className="text-xs font-medium text-ink">{stat.label}</p>
              <p className="mt-0.5 text-[0.62rem] text-muted-foreground">{stat.hint}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <section className="rounded-xl border border-border bg-white">
          <div className="flex items-center justify-between border-b border-border p-5">
            <h2 className="font-heading text-base font-semibold text-ink">Recent orders</h2>
            <Link
              href="/account/orders"
              className="flex items-center gap-1 text-[0.68rem] font-medium text-primary hover:underline"
            >
              View all <ArrowRight className="size-3" />
            </Link>
          </div>

          {orders.length ? (
            <div className="divide-y divide-border">
              {orders.map((order) => (
                <Link
                  key={order.id}
                  href={`/account/orders/${order.orderNumber}`}
                  className="flex gap-3 p-4 transition-colors hover:bg-muted/30"
                >
                  <div className="flex shrink-0 -space-x-2">
                    {order.items.slice(0, 2).map((item) => (
                      <div
                        key={item.id}
                        className="relative size-12 overflow-hidden rounded-lg border-2 border-white bg-muted"
                      >
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.productName}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                    ))}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-mono text-[0.68rem] font-medium text-ink">
                        {order.orderNumber}
                      </p>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                      {order.items.map((item) => item.productName).join(", ")}
                    </p>
                    <p className="mt-1 text-[0.65rem] text-muted-foreground">
                      {formatDate(order.createdAt)} · {order.items.length}{" "}
                      {order.items.length === 1 ? "item" : "items"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-ink">{formatCurrency(order.total)}</p>
                    <p className="mt-1 text-[0.62rem] text-muted-foreground">
                      {order.paymentStatus === "PAID"
                        ? "Paid"
                        : order.paymentMethod === "COD"
                          ? "COD"
                          : "Pending"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center px-6 py-12 text-center">
              <Package className="size-7 text-muted-foreground" />
              <p className="mt-3 text-sm font-medium text-ink">No orders yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Your first VELORA piece is one click away.
              </p>
              <Button
                className="mt-4 h-9 px-4 text-xs"
                render={<Link href="/shop">Explore the collection</Link>}
              />
            </div>
          )}
        </section>

        <div className="space-y-4">
          <LoyaltyProgress
            points={profile?.loyaltyPoints ?? 0}
            tier={(profile?.loyaltyTier ?? "SILVER") as LoyaltyTier}
          />

          <section className="rounded-xl border border-border bg-white p-5">
            <h2 className="font-heading text-sm font-semibold text-ink">Quick actions</h2>
            <div className="mt-3 space-y-1">
              {[
                { href: "/account/addresses", label: "Manage addresses", icon: MapPin },
                { href: "/account/returns", label: "Returns & exchanges", icon: RotateCcw, badge: activeReturns },
                { href: "/account/loyalty", label: "Loyalty rewards", icon: Sparkles },
                { href: "/account/notifications", label: "Notifications", icon: Bell },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="flex items-center gap-2 rounded-md px-2 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-ink"
                  >
                    <Icon className="size-3.5" />
                    {action.label}
                    {action.badge ? (
                      <span className="ml-auto rounded-full bg-primary/10 px-1.5 text-[0.55rem] font-semibold text-primary">
                        {action.badge}
                      </span>
                    ) : (
                      <ArrowRight className="ml-auto size-3" />
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {notifications.length ? (
        <section className="rounded-xl border border-border bg-white">
          <div className="flex items-center justify-between border-b border-border p-5">
            <h2 className="font-heading text-base font-semibold text-ink">Latest updates</h2>
            <Link
              href="/account/notifications"
              className="text-[0.68rem] font-medium text-primary hover:underline"
            >
              All notifications
            </Link>
          </div>
          <div className="divide-y divide-border">
            {notifications.map((notification) => (
              <Link
                key={notification.id}
                href={notification.href ?? "/account/notifications"}
                className="flex items-start gap-3 p-4 transition-colors hover:bg-muted/30"
              >
                <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                  <Bell className="size-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-medium text-ink">{notification.title}</p>
                    {!notification.readAt ? (
                      <span className="size-1.5 rounded-full bg-primary" />
                    ) : null}
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[0.68rem] text-muted-foreground">
                    {notification.message}
                  </p>
                </div>
                <span className="shrink-0 text-[0.6rem] text-muted-foreground">
                  {formatDate(notification.createdAt)}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

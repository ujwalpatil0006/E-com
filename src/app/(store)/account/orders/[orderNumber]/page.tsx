import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Clock3,
  CreditCard,
  MapPin,
  MessageCircle,
  Package,
  Truck,
} from "lucide-react";

import { OrderActions } from "@/components/account/order-actions";
import { OrderStatusBadge } from "@/components/account/order-status-badge";
import { ReorderButton, type ReorderItem } from "@/components/account/reorder-button";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/format";
import { requireUser } from "@/lib/guards";
import {
  canCancelOrder,
  canReturnOrder,
  fulfillmentSteps,
  orderStatusLabels,
} from "@/lib/order-status";
import { cn } from "@/lib/utils";
import { getOrderForUser } from "@/server/repositories/account";

export const metadata: Metadata = {
  title: "Order details",
  description: "Track your VELORA order.",
};

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const user = await requireUser("/account/orders");
  const { orderNumber } = await params;
  const order = await getOrderForUser(user.id, orderNumber);

  if (!order) notFound();

  const deliveredEvent = order.events.find((event) => event.status === "DELIVERED");
  const deliveredAt = deliveredEvent?.createdAt ?? null;
  const activeReturn = order.returns.some(
    (request) => request.status === "REQUESTED" || request.status === "APPROVED",
  );
  const currentStep = fulfillmentSteps.indexOf(order.status);
  const showProgress = !["CANCELLED", "RETURNED", "PENDING_PAYMENT"].includes(order.status);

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
    <div className="space-y-5">
      <Link
        href="/account/orders"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-ink"
      >
        <ArrowLeft className="size-3.5" />
        All orders
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-2xl font-semibold tracking-tight text-ink">
              {order.orderNumber}
            </h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Placed {formatDate(order.createdAt)} · {order.items.length}{" "}
            {order.items.length === 1 ? "item" : "items"} · {formatCurrency(order.total)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {reorderItems.length ? <ReorderButton items={reorderItems} /> : null}
          <OrderActions
            orderNumber={order.orderNumber}
            status={order.status}
            canCancel={canCancelOrder(order.status)}
            canReturn={canReturnOrder(order.status, deliveredAt) && !activeReturn}
          />
        </div>
      </div>

      {order.paymentStatus === "PENDING" && order.paymentMethod !== "COD" ? (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/25 bg-amber-500/5 p-4 text-sm text-amber-800">
          <Clock3 className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-medium">Payment is still pending</p>
            <p className="mt-0.5 text-xs">
              This order will not ship until payment is verified. If you were charged, contact
              care@velora.shop with your order number.
            </p>
          </div>
        </div>
      ) : null}

      {order.status === "CANCELLED" ? (
        <div className="rounded-lg border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
          This order was cancelled.{" "}
          {order.paymentStatus === "REFUNDED"
            ? "Your refund has been initiated to the original payment method."
            : "No payment was captured."}
        </div>
      ) : null}

      {activeReturn ? (
        <div className="flex items-start gap-2 rounded-lg border border-primary/20 bg-primary/[0.03] p-4 text-sm text-primary">
          <Package className="mt-0.5 size-4 shrink-0" />
          <p>A return request is in progress for this order. We&apos;ll update you by email.</p>
        </div>
      ) : null}

      {showProgress ? (
        <section className="rounded-xl border border-border bg-white p-5">
          <div className="flex items-center justify-between text-[0.62rem] font-medium tracking-[0.1em] text-muted-foreground uppercase">
            <span>Fulfilment</span>
            <span>{orderStatusLabels[order.status]}</span>
          </div>
          <div className="mt-5 grid grid-cols-5 gap-1">
            {fulfillmentSteps.map((step, index) => {
              const done = index <= currentStep;
              return (
                <div key={step} className="flex flex-col items-center gap-2 text-center">
                  <div className="relative flex w-full items-center">
                    {index > 0 ? (
                      <span
                        className={cn(
                          "absolute right-1/2 left-0 h-0.5",
                          done ? "bg-primary" : "bg-border",
                        )}
                      />
                    ) : null}
                    {index < fulfillmentSteps.length - 1 ? (
                      <span
                        className={cn(
                          "absolute right-0 left-1/2 h-0.5",
                          index < currentStep ? "bg-primary" : "bg-border",
                        )}
                      />
                    ) : null}
                    <span
                      className={cn(
                        "relative z-10 mx-auto grid size-6 place-items-center rounded-full border text-[0.55rem] font-semibold",
                        done
                          ? "border-primary bg-primary text-white"
                          : "border-border bg-white text-muted-foreground",
                      )}
                    >
                      {index < currentStep ? <Check className="size-3" /> : index + 1}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "text-[0.6rem] leading-tight",
                      done ? "font-medium text-ink" : "text-muted-foreground",
                    )}
                  >
                    {orderStatusLabels[step]}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-5 flex items-center gap-1.5 border-t border-border pt-3 text-[0.68rem] text-muted-foreground">
            <Truck className="size-3.5" />
            Estimated delivery{" "}
            <span className="font-medium text-ink">
              {formatDate(
                new Date(
                  new Date(order.placedAt ?? order.createdAt).getTime() + 4 * 86_400_000,
                ),
              )}
            </span>
          </p>
        </section>
      ) : null}

      <section className="overflow-hidden rounded-xl border border-border bg-white">
        <h2 className="border-b border-border p-4 font-heading text-base font-semibold text-ink">
          Items
        </h2>
        <div className="divide-y divide-border">
          {order.items.map((item) => (
            <div key={item.id} className="flex gap-3 p-4">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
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
                <Link
                  href={`/product/${item.product.slug}`}
                  className="line-clamp-1 text-sm font-medium text-ink hover:text-primary"
                >
                  {item.productName}
                </Link>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {item.variantLabel ?? "One size"} · Qty {item.quantity}
                </p>
                <p className="mt-1 text-[0.65rem] text-muted-foreground">
                  {formatCurrency(item.unitPrice)} each
                </p>
              </div>
              <p className="text-sm font-medium text-ink">{formatCurrency(item.total)}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-white p-5">
          <div className="flex items-center gap-1.5 text-[0.62rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            <MapPin className="size-3.5" /> Delivery address
          </div>
          {order.address ? (
            <>
              <p className="mt-2 text-sm font-medium text-ink">{order.address.fullName}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {order.address.line1}
                {order.address.line2 ? `, ${order.address.line2}` : ""},<br />
                {order.address.city}, {order.address.state} {order.address.postalCode}
                <br />
                {order.address.country} · {order.address.phone}
              </p>
            </>
          ) : (
            <p className="mt-2 text-xs text-muted-foreground">Address unavailable</p>
          )}
        </section>

        <section className="rounded-xl border border-border bg-white p-5">
          <div className="flex items-center gap-1.5 text-[0.62rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            <CreditCard className="size-3.5" /> Payment
          </div>
          <p className="mt-2 text-sm font-medium text-ink">
            {order.paymentMethod === "COD" ? "Cash on delivery" : "Online payment"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Status: {order.paymentStatus.toLowerCase()}
            {order.payments[0]?.method ? ` · ${order.payments[0].method}` : ""}
          </p>
          <div className="mt-3 space-y-1.5 border-t border-border pt-3 text-xs">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span className="text-ink">{formatCurrency(order.subtotal)}</span>
            </div>
            {order.discount > 0 ? (
              <div className="flex justify-between text-muted-foreground">
                <span>Discount {order.coupon ? `(${order.coupon.code})` : ""}</span>
                <span className="text-emerald-600">−{formatCurrency(order.discount)}</span>
              </div>
            ) : null}
            <div className="flex justify-between text-muted-foreground">
              <span>Shipping</span>
              <span className="text-ink">
                {order.shipping === 0 ? "Free" : formatCurrency(order.shipping)}
              </span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Tax</span>
              <span className="text-ink">{formatCurrency(order.tax)}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-1.5">
              <span className="font-medium text-ink">Total</span>
              <span className="font-semibold text-ink">{formatCurrency(order.total)}</span>
            </div>
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-border bg-white p-5">
        <h2 className="font-heading text-sm font-semibold text-ink">Order history</h2>
        <ol className="mt-3 space-y-3">
          {order.events.map((event) => (
            <li key={event.id} className="flex gap-3">
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground">
                <Check className="size-3" />
              </span>
              <div>
                <p className="text-xs font-medium text-ink">{orderStatusLabels[event.status]}</p>
                <p className="text-[0.65rem] text-muted-foreground">
                  {formatDate(event.createdAt)}
                  {event.note ? ` · ${event.note}` : ""}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/20 p-4">
        <p className="text-xs text-muted-foreground">
          Questions about this order? We usually reply within a few hours.
        </p>
        <Button
          variant="outline"
          className="h-8 gap-1.5 px-3 text-xs"
          render={
            <a href={`mailto:care@velora.shop?subject=Order ${order.orderNumber}`}>
              <MessageCircle className="size-3.5" />
              Contact support
            </a>
          }
        />
      </div>
    </div>
  );
}

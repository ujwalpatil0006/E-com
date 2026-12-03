import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowRight, Check, Clock3, CreditCard, MapPin, Package, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/format";
import { requireUser } from "@/lib/guards";
import { getOrderForUser } from "@/server/repositories/account";

export const metadata: Metadata = {
  title: "Order confirmed",
  description: "Your VELORA order is confirmed.",
};

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const user = await requireUser("/account/orders");
  const params = await searchParams;

  if (!params.order) {
    redirect("/account/orders");
  }

  const order = await getOrderForUser(user.id, params.order);
  if (!order) notFound();

  const estimated = new Date(order.placedAt ?? order.createdAt);
  estimated.setDate(estimated.getDate() + 4);
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const paid = order.paymentStatus === "PAID";
  const cod = order.paymentMethod === "COD";

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-16">
      <div className="text-center">
        <span
          className={
            paid || cod
              ? "mx-auto grid size-16 place-items-center rounded-full bg-emerald-500/10 text-emerald-600"
              : "mx-auto grid size-16 place-items-center rounded-full bg-amber-500/10 text-amber-600"
          }
        >
          {paid || cod ? <Check className="size-8" /> : <Clock3 className="size-8" />}
        </span>
        <p className="mt-5 font-mono text-[0.65rem] tracking-[0.24em] text-primary uppercase">
          Order {order.orderNumber}
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {paid || cod ? "You're all set." : "Waiting for payment."}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          {paid || cod
            ? `Thank you, ${order.address?.fullName.split(" ")[0] ?? "friend"}. We've sent a confirmation to ${user.email}. Your pieces are being prepared with care.`
            : "This order is still awaiting payment. Complete payment to confirm your pieces."}
        </p>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-white p-4">
          <div className="flex items-center gap-1.5 text-[0.62rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            <Package className="size-3.5" /> Order
          </div>
          <p className="mt-1.5 text-sm font-medium text-ink">{order.orderNumber}</p>
          <p className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
        </div>
        <div className="rounded-xl border border-border bg-white p-4">
          <div className="flex items-center gap-1.5 text-[0.62rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            <CreditCard className="size-3.5" /> Payment
          </div>
          <p className="mt-1.5 text-sm font-medium text-ink">
            {paid ? "Paid" : cod ? "Cash on delivery" : "Pending"}
          </p>
          <p className="text-xs text-muted-foreground">
            {paid ? order.payments[0]?.method ?? "Online" : cod ? "Pay at your door" : "Action needed"}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-white p-4">
          <div className="flex items-center gap-1.5 text-[0.62rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            <Clock3 className="size-3.5" /> Arrives by
          </div>
          <p className="mt-1.5 text-sm font-medium text-ink">{formatDate(estimated)}</p>
          <p className="text-xs text-muted-foreground">Free express delivery</p>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-white">
        <div className="flex items-center justify-between border-b border-border p-4">
          <h2 className="font-heading text-base font-semibold text-ink">
            {itemCount} {itemCount === 1 ? "piece" : "pieces"}
          </h2>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[0.6rem] font-medium text-muted-foreground">
            {order.status.replaceAll("_", " ").toLowerCase()}
          </span>
        </div>
        <div className="divide-y divide-border">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-3 p-4">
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
              </div>
              <p className="text-sm font-medium text-ink">{formatCurrency(item.total)}</p>
            </div>
          ))}
        </div>
        <div className="space-y-2 border-t border-border bg-muted/20 p-4 text-sm">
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
          <div className="flex justify-between border-t border-border pt-2">
            <span className="font-medium text-ink">Total</span>
            <span className="font-heading text-lg font-semibold text-ink">
              {formatCurrency(order.total)}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-white p-4">
          <div className="flex items-center gap-1.5 text-[0.62rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            <MapPin className="size-3.5" /> Delivering to
          </div>
          {order.address ? (
            <>
              <p className="mt-2 text-sm font-medium text-ink">{order.address.fullName}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {order.address.line1}
                {order.address.line2 ? `, ${order.address.line2}` : ""},<br />
                {order.address.city}, {order.address.state} {order.address.postalCode}
                <br />
                {order.address.phone}
              </p>
            </>
          ) : (
            <p className="mt-2 text-xs text-muted-foreground">Address unavailable</p>
          )}
        </div>
        <div className="rounded-xl border border-border bg-white p-4">
          <div className="flex items-center gap-1.5 text-[0.62rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            <Sparkles className="size-3.5" /> What happens next
          </div>
          <ol className="mt-2 space-y-1.5 text-xs text-muted-foreground">
            <li>1. We pick and pack your pieces within 24 hours.</li>
            <li>2. You&apos;ll get tracking as soon as it ships.</li>
            <li>3. Easy 15-day returns if the fit isn&apos;t right.</li>
          </ol>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button
          className="h-10 gap-2 px-5"
          render={
            <Link href="/account/orders">
              Track my order
              <ArrowRight className="size-4" />
            </Link>
          }
        />
        <Button
          variant="outline"
          className="h-10 px-5"
          render={<Link href="/shop">Keep exploring</Link>}
        />
      </div>
    </div>
  );
}

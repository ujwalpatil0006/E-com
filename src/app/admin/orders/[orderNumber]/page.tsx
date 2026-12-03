import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CreditCard, MapPin, Package, UserRound } from "lucide-react";

import { OrderStatusBadge } from "@/components/account/order-status-badge";
import { AdminOrderStatus } from "@/components/admin/admin-order-status";
import { AdminReturnActions } from "@/components/admin/admin-return-actions";
import { formatCurrency, formatDate } from "@/lib/format";
import { requireAdmin } from "@/lib/guards";
import { orderStatusLabels } from "@/lib/order-status";
import { cn } from "@/lib/utils";
import { getAdminOrder } from "@/server/repositories/admin";
import { nextAdminOrderStatuses } from "@/server/services/admin";

export const metadata: Metadata = {
  title: "Admin order",
  description: "Manage a VELORA order.",
};

const returnTones: Record<string, string> = {
  REQUESTED: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  APPROVED: "bg-blue-500/10 text-blue-700 border-blue-500/20",
  REJECTED: "bg-rose-500/10 text-rose-700 border-rose-500/20",
  COMPLETED: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
};

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  await requireAdmin();
  const { orderNumber } = await params;
  const order = await getAdminOrder(orderNumber);

  if (!order) notFound();

  const nextStatuses = nextAdminOrderStatuses(order.status);

  return (
    <div className="space-y-4">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-ink"
      >
        <ArrowLeft className="size-3.5" />
        All orders
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-2xl font-semibold tracking-tight text-ink">
              {order.orderNumber}
            </h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Placed {formatDate(order.createdAt)} · {order.items.length} line items ·{" "}
            {formatCurrency(order.total)}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/account/orders/${order.orderNumber}`}
            className="rounded-lg border border-border bg-white px-3 py-2 text-xs font-medium text-ink hover:border-primary/40"
          >
            Customer view
          </Link>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_330px]">
        <div className="space-y-4">
          <section className="overflow-hidden rounded-xl border border-border bg-white">
            <h2 className="border-b border-border p-4 font-heading text-base font-semibold text-ink">
              Items
            </h2>
            <div className="divide-y divide-border">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-3 p-4">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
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
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/admin/products/${item.productId}`}
                      className="line-clamp-1 text-sm font-medium text-ink hover:text-primary"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-[0.65rem] text-muted-foreground">
                      {item.product.brand.name} · {item.variantLabel ?? "One size"}
                      {item.variant?.sku ? ` · ${item.variant.sku}` : ""}
                    </p>
                    <p className="mt-1 text-[0.62rem] text-muted-foreground">
                      {formatCurrency(item.unitPrice)} × {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-ink">{formatCurrency(item.total)}</p>
                </div>
              ))}
            </div>
            <div className="space-y-1.5 border-t border-border bg-muted/20 p-4 text-xs">
              <Row label="Subtotal" value={formatCurrency(order.subtotal)} />
              {order.discount > 0 ? (
                <Row
                  label={`Discount${order.coupon ? ` (${order.coupon.code})` : ""}`}
                  value={`−${formatCurrency(order.discount)}`}
                />
              ) : null}
              <Row
                label="Shipping"
                value={order.shipping === 0 ? "Free" : formatCurrency(order.shipping)}
              />
              <Row label="Tax" value={formatCurrency(order.tax)} />
              <div className="flex justify-between border-t border-border pt-1.5 text-sm">
                <span className="font-medium text-ink">Total</span>
                <span className="font-semibold text-ink">{formatCurrency(order.total)}</span>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-white p-4">
            <h2 className="font-heading text-base font-semibold text-ink">Timeline</h2>
            <ol className="mt-3 space-y-3">
              {order.events.map((event) => (
                <li key={event.id} className="flex gap-3">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                    <Package className="size-2.5" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-ink">
                      {orderStatusLabels[event.status]}
                    </p>
                    <p className="text-[0.62rem] text-muted-foreground">
                      {formatDate(event.createdAt)}
                      {event.note ? ` · ${event.note}` : ""}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {order.returns.length ? (
            <section className="rounded-xl border border-border bg-white p-4">
              <h2 className="font-heading text-base font-semibold text-ink">Returns</h2>
              <div className="mt-3 space-y-3">
                {order.returns.map((request) => (
                  <div
                    key={request.id}
                    className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-border p-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "rounded-full border px-1.5 py-0.5 text-[0.55rem] font-medium",
                            returnTones[request.status],
                          )}
                        >
                          {request.status.toLowerCase()}
                        </span>
                        <span className="text-[0.62rem] text-muted-foreground">
                          {formatDate(request.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-ink">{request.reason}</p>
                      {request.description ? (
                        <p className="mt-0.5 text-[0.65rem] text-muted-foreground">
                          {request.description}
                        </p>
                      ) : null}
                    </div>
                    <AdminReturnActions id={request.id} status={request.status} />
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <div className="space-y-4">
          <section className="rounded-xl border border-border bg-white p-4">
            <h2 className="flex items-center gap-1.5 font-heading text-sm font-semibold text-ink">
              <UserRound className="size-3.5 text-primary" /> Customer
            </h2>
            <p className="mt-2 text-sm font-medium text-ink">{order.user.name ?? "Guest"}</p>
            <p className="text-xs text-muted-foreground">{order.user.email}</p>
            <p className="text-xs text-muted-foreground">{order.user.phone ?? "No phone"}</p>
            <p className="mt-1 text-[0.62rem] text-muted-foreground">
              {order.user.loyaltyTier} · loyalty member
            </p>
          </section>

          <section className="rounded-xl border border-border bg-white p-4">
            <h2 className="flex items-center gap-1.5 font-heading text-sm font-semibold text-ink">
              <MapPin className="size-3.5 text-primary" /> Delivery
            </h2>
            {order.address ? (
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                <span className="font-medium text-ink">{order.address.fullName}</span>
                <br />
                {order.address.line1}
                {order.address.line2 ? `, ${order.address.line2}` : ""},<br />
                {order.address.city}, {order.address.state} {order.address.postalCode}
                <br />
                {order.address.phone}
              </p>
            ) : (
              <p className="mt-2 text-xs text-muted-foreground">No address on file.</p>
            )}
          </section>

          <section className="rounded-xl border border-border bg-white p-4">
            <h2 className="flex items-center gap-1.5 font-heading text-sm font-semibold text-ink">
              <CreditCard className="size-3.5 text-primary" /> Payment
            </h2>
            <p className="mt-2 text-xs text-muted-foreground">
              Method: <span className="text-ink">{order.paymentMethod}</span>
            </p>
            <p className="text-xs text-muted-foreground">
              Status: <span className="text-ink">{order.paymentStatus}</span>
            </p>
            {order.payments.map((payment) => (
              <p key={payment.id} className="mt-1 font-mono text-[0.6rem] text-muted-foreground">
                {payment.provider} · {payment.status}
                {payment.providerPaymentId ? ` · ${payment.providerPaymentId}` : ""}
              </p>
            ))}
          </section>

          <section className="rounded-xl border border-border bg-white p-4">
            <h2 className="font-heading text-sm font-semibold text-ink">Update status</h2>
            <p className="mt-1 text-[0.62rem] text-muted-foreground">
              Current: {orderStatusLabels[order.status]}
            </p>
            <div className="mt-3">
              <AdminOrderStatus
                orderNumber={order.orderNumber}
                current={order.status}
                nextStatuses={nextStatuses}
              />
            </div>
          </section>

          {order.notes ? (
            <section className="rounded-xl border border-border bg-muted/20 p-4">
              <h2 className="text-[0.62rem] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                Internal notes
              </h2>
              <p className="mt-1.5 text-xs text-ink">{order.notes}</p>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-muted-foreground">
      <span>{label}</span>
      <span className="text-ink">{value}</span>
    </div>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/format";
import { requireUser } from "@/lib/guards";
import { cn } from "@/lib/utils";
import { getReturnRequests } from "@/server/repositories/account";

export const metadata: Metadata = {
  title: "Returns",
  description: "Track your VELORA returns and exchanges.",
};

const tones: Record<string, string> = {
  REQUESTED: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  APPROVED: "bg-blue-500/10 text-blue-700 border-blue-500/20",
  REJECTED: "bg-rose-500/10 text-rose-700 border-rose-500/20",
  COMPLETED: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
};

export default async function ReturnsPage() {
  const user = await requireUser("/account/returns");
  const returns = await getReturnRequests(user.id);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[0.62rem] tracking-[0.22em] text-primary uppercase">
            Easy exchanges
          </p>
          <h1 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Returns
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Start a return from any delivered order within 15 days.
          </p>
        </div>
        <Button
          variant="outline"
          className="h-9 gap-1.5 px-4 text-xs"
          render={
            <Link href="/account/orders?status=delivered">
              View delivered orders
              <ArrowRight className="size-3.5" />
            </Link>
          }
        />
      </div>

      {returns.length ? (
        <div className="space-y-3">
          {returns.map((request) => (
            <article
              key={request.id}
              className="rounded-xl border border-border bg-white p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex gap-3">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {request.order.items[0]?.image ? (
                      <Image
                        src={request.order.items[0].image}
                        alt={request.order.items[0].productName}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div>
                    <p className="font-mono text-xs font-medium text-ink">
                      {request.order.orderNumber}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                      {request.order.items[0]?.productName ?? "Order items"}
                    </p>
                    <p className="mt-1 text-[0.65rem] text-muted-foreground">
                      Requested {formatDate(request.createdAt)}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[0.6rem] font-medium",
                    tones[request.status] ?? "bg-muted text-muted-foreground border-border",
                  )}
                >
                  {request.status.toLowerCase()}
                </span>
              </div>

              <div className="mt-3 grid gap-2 border-t border-border pt-3 text-xs sm:grid-cols-2">
                <p className="text-muted-foreground">
                  <span className="font-medium text-ink">Reason: </span>
                  {request.reason}
                </p>
                {request.refundAmount ? (
                  <p className="text-muted-foreground sm:text-right">
                    <span className="font-medium text-ink">Refund: </span>
                    {formatCurrency(request.refundAmount)}
                  </p>
                ) : null}
                {request.description ? (
                  <p className="text-muted-foreground sm:col-span-2">{request.description}</p>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-muted">
            <RotateCcw className="size-6 text-muted-foreground" />
          </span>
          <h2 className="mt-4 font-heading text-lg font-semibold text-ink">No returns yet</h2>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            If something isn&apos;t right, open a delivered order and choose return or exchange.
          </p>
          <Button
            className="mt-5 h-9 px-4 text-xs"
            render={<Link href="/account/orders">Go to orders</Link>}
          />
        </div>
      )}

      <div className="rounded-xl border border-border bg-muted/20 p-4 text-xs text-muted-foreground">
        <p className="font-medium text-ink">How returns work</p>
        <p className="mt-1 leading-relaxed">
          Request within 15 days of delivery. Keep tags and packaging intact. Once approved, a
          pickup is scheduled within 48 hours and refunds land in 5–7 business days after quality
          check.
        </p>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

import { AdminReturnActions } from "@/components/admin/admin-return-actions";
import { formatCurrency, formatDate } from "@/lib/format";
import { requireAdmin } from "@/lib/guards";
import { cn } from "@/lib/utils";
import { getAdminReturns } from "@/server/repositories/admin";

export const metadata: Metadata = {
  title: "Returns",
  description: "Review VELORA return requests.",
};

const tones: Record<string, string> = {
  REQUESTED: "border-amber-500/20 bg-amber-500/10 text-amber-700",
  APPROVED: "border-blue-500/20 bg-blue-500/10 text-blue-700",
  REJECTED: "border-rose-500/20 bg-rose-500/10 text-rose-700",
  COMPLETED: "border-emerald-500/20 bg-emerald-500/10 text-emerald-700",
};

export default async function AdminReturnsPage() {
  await requireAdmin();
  const returns = await getAdminReturns();
  const pending = returns.filter((entry) => entry.status === "REQUESTED").length;

  return (
    <div className="space-y-4">
      <div>
        <p className="font-mono text-[0.62rem] tracking-[0.22em] text-primary uppercase">
          After-sales
        </p>
        <h1 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-ink">
          Returns
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {returns.length} requests · {pending} awaiting review
        </p>
      </div>

      {!returns.length ? (
        <div className="rounded-xl border border-border bg-white px-4 py-16 text-center">
          <RotateCcw className="mx-auto size-8 text-muted-foreground/40" />
          <p className="mt-2 text-sm font-medium text-ink">No return requests yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Requests raised from order pages will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {returns.map((request) => {
            const item = request.order.items[0];
            return (
              <article
                key={request.id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border bg-white p-4"
              >
                <div className="flex min-w-0 gap-3">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {item?.image ? (
                      <Image
                        src={item.image}
                        alt={item.productName}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/orders/${request.order.orderNumber}`}
                        className="font-mono text-xs font-medium text-ink hover:text-primary"
                      >
                        {request.order.orderNumber}
                      </Link>
                      <span
                        className={cn(
                          "rounded-full border px-1.5 py-0.5 text-[0.55rem] font-medium",
                          tones[request.status],
                        )}
                      >
                        {request.status.toLowerCase()}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-ink">{request.reason}</p>
                    {request.description ? (
                      <p className="mt-0.5 line-clamp-2 max-w-xl text-xs text-muted-foreground">
                        {request.description}
                      </p>
                    ) : null}
                    <p className="mt-1 text-[0.62rem] text-muted-foreground">
                      {request.user.name ?? request.user.email} · {formatDate(request.createdAt)} ·{" "}
                      {formatCurrency(request.refundAmount ?? request.order.total)}
                    </p>
                  </div>
                </div>
                <AdminReturnActions id={request.id} status={request.status} />
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

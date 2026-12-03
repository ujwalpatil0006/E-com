"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { OrderStatus } from "@/generated/prisma/client";
import { orderStatusLabels } from "@/lib/order-status";

export function AdminOrderStatus({
  orderNumber,
  current,
  nextStatuses,
}: {
  orderNumber: string;
  current: OrderStatus;
  nextStatuses: OrderStatus[];
}) {
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus | "">(nextStatuses[0] ?? "");
  const [note, setNote] = useState("");
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!nextStatuses.length) {
    return (
      <p className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
        This order is in a final state. No further status changes.
      </p>
    );
  }

  async function update() {
    if (!status) return;
    setWorking(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/orders/${orderNumber}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, note: note || undefined }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Could not update the order.");
        setWorking(false);
        return;
      }

      toast.success(`Order moved to ${orderStatusLabels[status]}`);
      setNote("");
      setWorking(false);
      router.refresh();
    } catch {
      setError("We couldn't reach the server. Please try again.");
      setWorking(false);
    }
  }

  return (
    <div className="space-y-2">
      <div className="space-y-1.5">
        <Label htmlFor="admin-next-status" className="text-[0.68rem]">
          Move to
        </Label>
        <select
          id="admin-next-status"
          value={status}
          onChange={(event) => setStatus(event.target.value as OrderStatus)}
          className="h-9 w-full rounded-lg border border-border bg-white px-2.5 text-xs text-ink outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {nextStatuses.map((entry) => (
            <option key={entry} value={entry}>
              {orderStatusLabels[entry]}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="admin-order-note" className="text-[0.68rem]">
          Internal note (optional)
        </Label>
        <Textarea
          id="admin-order-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={2}
          placeholder="e.g. Handed to courier partner"
          className="text-xs"
        />
      </div>
      {error ? (
        <p className="rounded-md border border-destructive/20 bg-destructive/5 px-2.5 py-2 text-[0.68rem] text-destructive">
          {error}
        </p>
      ) : null}
      <Button
        className="h-8 w-full gap-1.5 text-xs"
        onClick={update}
        disabled={working || !status}
      >
        {working ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <RefreshCw className="size-3.5" />
        )}
        Update from {orderStatusLabels[current]}
      </Button>
    </div>
  );
}

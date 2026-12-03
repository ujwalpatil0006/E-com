"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RotateCcw, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { OrderStatus } from "@/generated/prisma/client";

const cancelReasons = [
  "Changed my mind",
  "Found a better price",
  "Ordered the wrong item",
  "Delivery is taking too long",
  "Other",
];

const returnReasons = [
  "Wrong size or fit",
  "Item damaged or defective",
  "Not as described",
  "Changed my mind",
  "Received the wrong item",
  "Other",
];

export function OrderActions({
  orderNumber,
  status,
  canCancel,
  canReturn,
}: {
  orderNumber: string;
  status: OrderStatus;
  canCancel: boolean;
  canReturn: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"cancel" | "return" | null>(null);
  const [reason, setReason] = useState(cancelReasons[0]);
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [working, setWorking] = useState(false);

  const reasons = mode === "return" ? returnReasons : cancelReasons;

  function open(next: "cancel" | "return") {
    setMode(next);
    setReason(next === "return" ? returnReasons[0] : cancelReasons[0]);
    setDescription("");
    setError(null);
  }

  async function submit() {
    if (!mode) return;
    setWorking(true);
    setError(null);

    try {
      const endpoint =
        mode === "return"
          ? `/api/orders/${orderNumber}/return`
          : `/api/orders/${orderNumber}/cancel`;
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "return" ? { reason, description } : { reason: description || reason },
        ),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Something went wrong.");
        setWorking(false);
        return;
      }

      toast.success(mode === "cancel" ? "Order cancelled" : "Return requested");
      setMode(null);
      setWorking(false);
      router.refresh();
    } catch {
      setError("We couldn't reach the server. Please try again.");
      setWorking(false);
    }
  }

  if (!canCancel && !canReturn) return null;

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {canCancel ? (
          <Button
            variant="outline"
            className="h-8 gap-1.5 px-3 text-xs text-destructive hover:text-destructive"
            onClick={() => open("cancel")}
          >
            <X className="size-3.5" />
            Cancel order
          </Button>
        ) : null}
        {canReturn ? (
          <Button
            variant="outline"
            className="h-8 gap-1.5 px-3 text-xs"
            onClick={() => open("return")}
          >
            <RotateCcw className="size-3.5" />
            Return or exchange
          </Button>
        ) : null}
        <span className="sr-only">{status}</span>
      </div>

      {mode ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-border bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-semibold text-ink">
                  {mode === "cancel" ? "Cancel this order?" : "Start a return"}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {mode === "cancel"
                    ? "Stock will be released and any payment refunded to the original method."
                    : "Our team reviews returns within 24 hours. Keep the tags on."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMode(null)}
                className="text-muted-foreground hover:text-ink"
                aria-label="Close"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="order-action-reason" className="text-xs">
                  Reason
                </Label>
                <select
                  id="order-action-reason"
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-white px-2.5 text-sm text-ink outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {reasons.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="order-action-notes" className="text-xs">
                  {mode === "return" ? "Details (optional)" : "Anything else? (optional)"}
                </Label>
                <Textarea
                  id="order-action-notes"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={3}
                  placeholder={
                    mode === "return"
                      ? "Tell us what went wrong so we can make it right."
                      : "Help us improve — what happened?"
                  }
                  className="text-sm"
                />
              </div>
            </div>

            {error ? (
              <p className="mt-3 rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                {error}
              </p>
            ) : null}

            <div className="mt-4 flex gap-2">
              <Button
                variant="outline"
                className="h-9 flex-1 text-xs"
                onClick={() => setMode(null)}
                disabled={working}
              >
                Keep order
              </Button>
              <Button
                className="h-9 flex-1 text-xs"
                onClick={submit}
                disabled={working}
                variant={mode === "cancel" ? "destructive" : "default"}
              >
                {working ? <Loader2 className="size-3.5 animate-spin" /> : null}
                {mode === "cancel" ? "Cancel order" : "Submit request"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

export function CouponActions({ id, active }: { id: string; active: boolean }) {
  const router = useRouter();
  const [working, setWorking] = useState<"toggle" | "delete" | null>(null);
  const [confirm, setConfirm] = useState(false);

  async function toggle() {
    setWorking("toggle");
    try {
      const response = await fetch(`/api/admin/coupons/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !active }),
      });
      if (!response.ok) {
        toast.error("Could not update this coupon");
        setWorking(null);
        return;
      }
      toast.success(active ? "Coupon paused" : "Coupon activated");
      setWorking(null);
      router.refresh();
    } catch {
      toast.error("Could not update this coupon");
      setWorking(null);
    }
  }

  async function remove() {
    if (!confirm) {
      setConfirm(true);
      return;
    }
    setWorking("delete");
    try {
      const response = await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
      if (!response.ok) {
        toast.error("Could not remove this coupon");
        setWorking(null);
        return;
      }
      toast.success("Coupon removed");
      router.refresh();
    } catch {
      toast.error("Could not remove this coupon");
      setWorking(null);
    }
  }

  return (
    <div className="flex items-center justify-end gap-1">
      <button
        type="button"
        onClick={toggle}
        disabled={Boolean(working)}
        className={cn(
          "h-6 rounded-full border px-2 text-[0.55rem] font-medium",
          active
            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700"
            : "border-border bg-muted text-muted-foreground",
        )}
      >
        {working === "toggle" ? "…" : active ? "active" : "paused"}
      </button>
      <button
        type="button"
        onClick={remove}
        disabled={Boolean(working)}
        className={cn(
          "grid size-6 place-items-center rounded-md text-muted-foreground hover:bg-destructive/5 hover:text-destructive",
          confirm && "bg-destructive/10 text-destructive",
        )}
        aria-label={confirm ? "Confirm delete coupon" : "Delete coupon"}
      >
        {working === "delete" ? (
          <Loader2 className="size-3 animate-spin" />
        ) : (
          <Trash2 className="size-3" />
        )}
      </button>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useCartStore, type CartItem } from "@/stores/cart-store";

export type ReorderItem = Omit<CartItem, "quantity"> & { quantity: number };

export function ReorderButton({
  items,
  variant = "outline",
  className,
}: {
  items: ReorderItem[];
  variant?: "default" | "outline";
  className?: string;
}) {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const [working, setWorking] = useState(false);

  function reorder() {
    setWorking(true);
    let added = 0;
    let skipped = 0;

    for (const item of items) {
      if (item.maxStock < 1) {
        skipped += 1;
        continue;
      }
      const { quantity, ...cartItem } = item;
      addItem(cartItem, Math.min(quantity, item.maxStock));
      added += 1;
    }

    if (!added) {
      toast.error("These pieces are out of stock right now.");
      setWorking(false);
      return;
    }

    toast.success(`${added} ${added === 1 ? "piece" : "pieces"} added to your bag`, {
      description: skipped ? `${skipped} unavailable item${skipped === 1 ? "" : "s"} skipped.` : undefined,
    });
    router.push("/cart");
  }

  return (
    <Button
      variant={variant}
      className={className ?? "h-8 gap-1.5 px-3 text-xs"}
      onClick={reorder}
      disabled={working}
    >
      {working ? <Loader2 className="size-3.5 animate-spin" /> : <RotateCcw className="size-3.5" />}
      Reorder
    </Button>
  );
}

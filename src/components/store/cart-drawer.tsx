"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { useHydrated } from "@/hooks/use-hydrated";
import { formatCurrency } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";
import { useCartStore, cartCount, cartSubtotal } from "@/stores/cart-store";
import { useUIStore } from "@/stores/ui-store";

/**
 * The bag as a slide-out drawer. It reads the same persisted cart store as the
 * /cart page, so quantities, stock caps and checkout totals stay in sync.
 */
export function CartDrawer() {
  const hydrated = useHydrated();
  const open = useUIStore((state) => state.cartOpen);
  const setOpen = useUIStore((state) => state.setCartOpen);
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const setQuantity = useCartStore((state) => state.setQuantity);

  const subtotal = cartSubtotal(items);
  const count = cartCount(items);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-full gap-0 border-l border-ink/15 bg-ivory p-0 text-ink sm:max-w-[430px]"
      >
        <SheetTitle className="sr-only">Your bag</SheetTitle>
        <SheetDescription className="sr-only">
          Review the pieces in your bag, adjust quantities or continue to checkout.
        </SheetDescription>

        <header className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <div className="flex items-baseline gap-2">
            <p className="font-heading text-xl leading-none">Your bag</p>
            {hydrated && count > 0 ? (
              <span className="text-[0.6rem] tracking-[0.18em] text-stone uppercase tabular-nums">
                {count} {count === 1 ? "piece" : "pieces"}
              </span>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-[0.58rem] tracking-[0.22em] text-stone uppercase transition-colors hover:text-ink"
          >
            Close
          </button>
        </header>

        {!hydrated ? (
          <div className="flex-1 space-y-4 px-5 py-6">
            {[1, 2].map((row) => (
              <div key={row} className="h-24 animate-pulse bg-muted" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="grid size-14 place-items-center border border-ink/15">
              <ShoppingBag className="size-5 stroke-[1.2] text-stone" />
            </span>
            <p className="mt-6 font-heading text-2xl leading-tight">Nothing in the bag yet</p>
            <p className="mt-3 max-w-xs text-[0.8rem] leading-6 text-stone">
              Begin with the new collection, or the pieces the house is known for.
            </p>
            <Link
              href="/shop"
              onClick={() => setOpen(false)}
              className="mt-7 inline-flex h-11 items-center gap-2 bg-ink px-7 text-[0.62rem] tracking-[0.22em] text-ivory uppercase transition-opacity hover:opacity-85"
            >
              Shop the collection
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5">
              <ul className="divide-y divide-ink/10">
                {items.map((item) => (
                  <li key={item.variantId} className="flex gap-4 py-5">
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={() => setOpen(false)}
                      className="relative aspect-[4/5] w-[76px] shrink-0 overflow-hidden bg-muted"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="76px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[0.54rem] tracking-[0.2em] text-stone uppercase">
                            {item.brand}
                          </p>
                          <Link
                            href={`/product/${item.slug}`}
                            onClick={() => setOpen(false)}
                            className="mt-1 block truncate text-[0.82rem] text-ink hover:text-clay"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-0.5 text-[0.68rem] text-stone">{item.variantLabel}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            removeItem(item.variantId);
                            toast.success("Removed from bag");
                          }}
                          aria-label={`Remove ${item.name}`}
                          className="grid size-7 shrink-0 place-items-center text-stone transition-colors hover:text-destructive"
                        >
                          <Trash2 className="size-3.5 stroke-[1.4]" />
                        </button>
                      </div>

                      <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                        <div className="flex h-8 items-center border border-ink/20">
                          <button
                            type="button"
                            onClick={() => setQuantity(item.variantId, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            aria-label="Decrease quantity"
                            className="grid h-full w-7 place-items-center text-ink disabled:opacity-30"
                          >
                            <Minus className="size-2.5" />
                          </button>
                          <span className="w-6 text-center text-[0.7rem] tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQuantity(item.variantId, item.quantity + 1)}
                            disabled={item.quantity >= item.maxStock}
                            aria-label="Increase quantity"
                            className="grid h-full w-7 place-items-center text-ink disabled:opacity-30"
                          >
                            <Plus className="size-2.5" />
                          </button>
                        </div>
                        <p className="text-[0.82rem] tabular-nums">
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <footer className="border-t border-ink/10 px-5 pt-4 pb-5">
              <div className="flex items-center justify-between text-[0.6rem] tracking-[0.12em] text-stone uppercase">
                <span>
                  {remaining > 0
                    ? `Add ${formatCurrency(remaining)} for free express shipping`
                    : "Free express shipping unlocked"}
                </span>
              </div>
              <div className="mt-2 h-px w-full bg-ink/10">
                <div className="h-px bg-ink transition-[width] duration-500" style={{ width: `${progress}%` }} />
              </div>

              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-[0.6rem] tracking-[0.2em] text-stone uppercase">
                  Subtotal
                </span>
                <span className="font-heading text-xl tabular-nums">{formatCurrency(subtotal)}</span>
              </div>
              <p className="mt-1 text-[0.62rem] text-stone">
                Taxes and shipping calculated at checkout.
              </p>

              <Link
                href="/checkout"
                onClick={() => setOpen(false)}
                className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 bg-ink text-[0.64rem] tracking-[0.24em] text-ivory uppercase transition-opacity hover:opacity-85"
              >
                Checkout
                <ArrowRight className="size-3.5" />
              </Link>

              <div className="mt-3 flex items-center justify-between gap-3 text-[0.62rem] tracking-[0.18em] uppercase">
                <Link
                  href="/cart"
                  onClick={() => setOpen(false)}
                  className="link-underline text-ink"
                >
                  View bag
                </Link>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="link-underline text-stone hover:text-ink"
                >
                  Continue shopping
                </button>
              </div>
            </footer>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Heart,
  Loader2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";
import { formatCurrency } from "@/lib/format";
import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
  calculateTax,
} from "@/lib/pricing";
import { cn } from "@/lib/utils";
import type { ProductCard as ProductCardData } from "@/server/repositories/catalog";
import { useCartStore, cartSubtotal } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";

type AppliedCoupon = {
  code: string;
  description: string | null;
  discount: number;
};

export function CartView({ recommendations }: { recommendations: ProductCardData[] }) {
  const hydrated = useHydrated();
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const clear = useCartStore((state) => state.clear);
  const wishlistItems = useWishlistStore((state) => state.items);
  const toggleWishlist = useWishlistStore((state) => state.toggle);

  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);

  const subtotal = cartSubtotal(items);
  const discount = coupon?.discount ?? 0;
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const tax = calculateTax(Math.max(0, subtotal - discount));
  const total = Math.max(0, subtotal - discount + shipping + tax);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const freeShippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  function resetCoupon() {
    setCoupon(null);
    setCouponCode("");
    setCouponError(null);
  }

  async function applyCoupon(event: React.FormEvent) {
    event.preventDefault();
    setApplying(true);
    setCouponError(null);

    const response = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponCode, subtotal }),
    });

    const data = (await response.json().catch(() => ({}))) as {
      coupon?: AppliedCoupon;
      error?: string;
    };

    if (!response.ok || !data.coupon) {
      setCouponError(data.error ?? "Could not apply this code");
      setApplying(false);
      return;
    }

    setCoupon(data.coupon);
    toast.success(`Coupon ${data.coupon.code} applied`);
    setApplying(false);
  }

  function changeQuantity(variantId: string, quantity: number) {
    setQuantity(variantId, quantity);
    if (coupon) resetCoupon();
  }

  function remove(variantId: string) {
    removeItem(variantId);
    if (coupon) resetCoupon();
    toast.success("Removed from bag");
  }

  function saveForLater(item: (typeof items)[number]) {
    const exists = wishlistItems.some((entry) => entry.productId === item.productId);
    if (!exists) {
      toggleWishlist({
        productId: item.productId,
        slug: item.slug,
        name: item.name,
        brand: item.brand,
        image: item.image,
        price: item.price,
        compareAtPrice: item.compareAtPrice,
      });
    }
    removeItem(item.variantId);
    resetCoupon();
    toast.success("Moved to wishlist");
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        <div className="h-8 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-32 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-md text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-muted">
            <ShoppingBag className="size-7 text-muted-foreground" />
          </span>
          <h1 className="mt-6 font-heading text-3xl font-semibold text-ink">Your bag is empty</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Nothing here yet. Start with the new edit or browse trending pieces from the community.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              className="h-10 px-5"
              render={
                <Link href="/shop">
                  Shop the collection
                  <ArrowRight className="size-4" />
                </Link>
              }
            />
            <Button
              variant="outline"
              className="h-10 px-5"
              render={<Link href="/deals">View deals</Link>}
            />
          </div>
        </div>

        {recommendations.length ? (
          <div className="mt-16 border-t border-border pt-10">
            <h2 className="font-heading text-2xl font-semibold text-ink">Trending right now</h2>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
              {recommendations.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[0.65rem] tracking-[0.24em] text-primary uppercase">
            Almost yours
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Your bag
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {items.reduce((count, item) => count + item.quantity, 0)} items · prices include taxes
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            clear();
            resetCoupon();
            toast.success("Bag cleared");
          }}
          className="text-xs text-muted-foreground underline-offset-4 hover:text-destructive hover:underline"
        >
          Clear bag
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_370px] lg:gap-12">
        <div>
          <div className="overflow-hidden rounded-xl border border-border bg-white">
            {items.map((item, index) => (
              <div
                key={item.variantId}
                className={cn(
                  "flex gap-4 p-4 sm:gap-5 sm:p-5",
                  index !== items.length - 1 && "border-b border-border",
                )}
              >
                <Link
                  href={`/product/${item.slug}`}
                  className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-lg bg-muted sm:w-28"
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[0.62rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                        {item.brand}
                      </p>
                      <Link
                        href={`/product/${item.slug}`}
                        className="mt-0.5 block truncate text-sm font-medium text-ink hover:text-primary"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.variantLabel}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(item.variantId)}
                      className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/5 hover:text-destructive"
                      aria-label="Remove item"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 items-center rounded-lg border border-border">
                        <button
                          type="button"
                          onClick={() => changeQuantity(item.variantId, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="grid h-full w-8 place-items-center text-ink disabled:opacity-30"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="size-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => changeQuantity(item.variantId, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          className="grid h-full w-8 place-items-center text-ink disabled:opacity-30"
                          aria-label="Increase quantity"
                        >
                          <Plus className="size-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => saveForLater(item)}
                        className="flex items-center gap-1 text-[0.68rem] text-muted-foreground hover:text-ink"
                      >
                        <Heart className="size-3.5" />
                        Save
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-ink">
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                      {item.quantity > 1 ? (
                        <p className="text-[0.62rem] text-muted-foreground">
                          {formatCurrency(item.price)} each
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-border bg-white p-4">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-ink">
                <Truck className="size-4 text-primary" />
                {remainingForFreeShipping > 0
                  ? `Add ${formatCurrency(remainingForFreeShipping)} for free express shipping`
                  : "You have unlocked free express shipping"}
              </span>
              <span className="text-muted-foreground">{formatCurrency(FREE_SHIPPING_THRESHOLD)}</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-cyan-brand transition-all"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-border bg-white p-4 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 shrink-0 text-primary" />
            Secure checkout with encrypted payments. 7-day returns on all orders.
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-border bg-white p-5">
            <h2 className="font-heading text-lg font-semibold text-ink">Order summary</h2>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-medium text-ink">{formatCurrency(subtotal)}</span>
              </div>
              {coupon ? (
                <div className="flex items-center justify-between text-emerald-600">
                  <span className="flex items-center gap-1">
                    <Tag className="size-3" />
                    {coupon.code}
                    <button
                      type="button"
                      onClick={resetCoupon}
                      className="ml-1 text-muted-foreground hover:text-destructive"
                      aria-label="Remove coupon"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                  <span>−{formatCurrency(coupon.discount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span className={shipping === 0 ? "font-medium text-emerald-600" : "text-ink"}>
                  {shipping === 0 ? "Free" : formatCurrency(shipping)}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Tax (5%)</span>
                <span className="text-ink">{formatCurrency(tax)}</span>
              </div>
              <div className="h-px bg-border" />
              <div className="flex items-baseline justify-between">
                <span className="font-medium text-ink">Total</span>
                <span className="font-heading text-xl font-semibold text-ink">
                  {formatCurrency(total)}
                </span>
              </div>
            </div>

            {!coupon ? (
              <form onSubmit={applyCoupon} className="mt-5">
                <div className="flex gap-2">
                  <input
                    value={couponCode}
                    onChange={(event) => setCouponCode(event.target.value.toUpperCase())}
                    placeholder="Coupon code"
                    className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-white px-3 font-mono text-xs text-ink outline-none focus:border-primary"
                  />
                  <Button
                    type="submit"
                    variant="outline"
                    size="sm"
                    disabled={applying || !couponCode.trim()}
                    className="h-9 px-3 text-xs"
                  >
                    {applying ? <Loader2 className="size-3.5 animate-spin" /> : "Apply"}
                  </Button>
                </div>
                {couponError ? (
                  <p className="mt-2 text-[0.68rem] text-destructive">{couponError}</p>
                ) : (
                  <p className="mt-2 text-[0.68rem] text-muted-foreground">
                    Try <span className="font-mono text-ink">VELORA10</span> or{" "}
                    <span className="font-mono text-ink">WELCOME200</span>
                  </p>
                )}
              </form>
            ) : (
              <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-[0.68rem] text-emerald-700">
                You are saving {formatCurrency(coupon.discount)} with {coupon.code}.
              </p>
            )}

            <Button
              className="mt-5 h-11 w-full gap-2 text-sm font-semibold"
              render={
                <Link href={coupon ? `/checkout?coupon=${coupon.code}` : "/checkout"}>
                  Secure checkout
                  <ArrowRight className="size-4" />
                </Link>
              }
            />

            <div className="mt-5 border-t border-border pt-4">
              <p className="flex items-center gap-1.5 text-[0.65rem] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                <Tag className="size-3" />
                Accepted payments
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {["UPI", "VISA", "Mastercard", "Net Banking", "COD"].map((method) => (
                  <span
                    key={method}
                    className="rounded border border-border px-2 py-1 text-[0.6rem] font-medium text-muted-foreground"
                  >
                    {method}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {recommendations.length ? (
        <div className="mt-14 border-t border-border pt-10">
          <h2 className="font-heading text-2xl font-semibold text-ink">You may also like</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            {recommendations.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

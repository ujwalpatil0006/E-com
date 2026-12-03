"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Heart,
  Minus,
  Plus,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";
import { discountPercent, formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import { useCompareStore } from "@/stores/compare-store";
import { useWishlistStore } from "@/stores/wishlist-store";

type Variant = {
  id: string;
  size: string | null;
  color: string | null;
  colorHex: string | null;
  price: number;
  stock: number;
  sku: string;
};

export function ProductPurchase({
  product,
  variants,
  flashSale,
}: {
  product: {
    id: string;
    slug: string;
    name: string;
    brand: string;
    basePrice: number;
    compareAtPrice: number | null;
    image: string;
  };
  variants: Variant[];
  flashSale: { discountPercent: number; endsAt: Date; title: string } | null;
}) {
  const router = useRouter();
  const hydrated = useHydrated();
  const addItem = useCartStore((state) => state.addItem);
  const wishlistItems = useWishlistStore((state) => state.items);
  const toggleWishlist = useWishlistStore((state) => state.toggle);
  const compareItems = useCompareStore((state) => state.items);
  const toggleCompare = useCompareStore((state) => state.toggle);

  const colors = Array.from(
    new Map(
      variants.filter((variant) => variant.color).map((variant) => [variant.color!, variant.colorHex]),
    ),
    ([name, hex]) => ({ name, hex }),
  );
  const firstAvailable =
    variants.find((variant) => variant.stock > 0) ?? variants[0] ?? null;

  const [selectedColor, setSelectedColor] = useState<string | null>(
    firstAvailable?.color ?? null,
  );
  const [selectedSize, setSelectedSize] = useState<string | null>(
    firstAvailable?.size ?? null,
  );
  const [quantity, setQuantity] = useState(1);

  const colorVariants = selectedColor
    ? variants.filter((variant) => variant.color === selectedColor)
    : variants;
  const sizes = Array.from(
    new Map(
      colorVariants.filter((variant) => variant.size).map((variant) => [variant.size!, variant]),
    ).keys(),
  );
  const selectedVariant =
    colorVariants.find((variant) => variant.size === selectedSize) ??
    colorVariants.find((variant) => !variant.size) ??
    null;

  const basePrice = selectedVariant?.price ?? product.basePrice;
  const effectivePrice = flashSale
    ? Math.round(basePrice * (1 - flashSale.discountPercent / 100))
    : basePrice;
  const compareAt = flashSale
    ? basePrice
    : (product.compareAtPrice ?? (basePrice > product.basePrice ? product.basePrice : null));
  const discount = discountPercent(effectivePrice, compareAt);
  const stock = selectedVariant?.stock ?? 0;
  const inStock = stock > 0;
  const wishlisted =
    hydrated && wishlistItems.some((entry) => entry.productId === product.id);
  const comparing =
    hydrated && compareItems.some((entry) => entry.productId === product.id);

  function handleColorChange(color: string) {
    setSelectedColor(color);
    const candidates = variants.filter((variant) => variant.color === color);
    const preferred = candidates.find(
      (variant) => variant.size === selectedSize && variant.stock > 0,
    );
    const fallback = candidates.find((variant) => variant.stock > 0) ?? candidates[0];
    setSelectedSize(preferred?.size ?? fallback?.size ?? null);
    setQuantity(1);
  }

  function handleSizeChange(size: string) {
    setSelectedSize(size);
    setQuantity(1);
  }

  function handleAdd(redirectToCheckout = false) {
    if (!selectedVariant || !inStock) {
      toast.error("Please choose an available option");
      return;
    }

    addItem(
      {
        productId: product.id,
        variantId: selectedVariant.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        image: product.image,
        variantLabel:
          [selectedVariant.color, selectedVariant.size].filter(Boolean).join(" / ") || "Default",
        price: effectivePrice,
        compareAtPrice: compareAt,
        maxStock: selectedVariant.stock,
      },
      quantity,
    );

    if (redirectToCheckout) {
      router.push("/checkout");
      return;
    }

    toast.success("Added to bag", {
      description: `${product.name} · ${[selectedVariant.color, selectedVariant.size].filter(Boolean).join(" / ")}`,
    });
  }

  function handleWishlist() {
    toggleWishlist({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      image: product.image,
      price: effectivePrice,
      compareAtPrice: compareAt,
    });
    toast.success(wishlisted ? "Removed from wishlist" : "Saved to wishlist", {
      description: product.name,
    });
  }

  function handleCompare() {
    const wasComparing = compareItems.some((entry) => entry.productId === product.id);
    const added = toggleCompare({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      image: product.image,
      price: effectivePrice,
    });

    if (!wasComparing && !added) {
      toast.error("Compare list is full", { description: "Remove an item to add another." });
      return;
    }

    toast.success(wasComparing ? "Removed from compare" : "Added to compare", {
      description: product.name,
    });
  }

  const lowStock = inStock && stock <= 10;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[0.68rem] font-medium tracking-[0.18em] text-muted-foreground uppercase">
          {product.brand}
        </span>
        {flashSale ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[0.62rem] font-semibold text-primary">
            <Zap className="size-2.5" />
            {flashSale.title} · −{flashSale.discountPercent}%
          </span>
        ) : null}
      </div>

      <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        {product.name}
      </h1>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <span className="text-2xl font-semibold text-ink">{formatCurrency(effectivePrice)}</span>
        {compareAt && compareAt > effectivePrice ? (
          <>
            <span className="text-base text-muted-foreground line-through">
              {formatCurrency(compareAt)}
            </span>
            <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive">
              Save {discount}%
            </span>
          </>
        ) : null}
        <span className="text-xs text-muted-foreground">Inclusive of all taxes</span>
      </div>

      {colors.length > 0 ? (
        <div className="mt-7">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold tracking-[0.08em] text-ink uppercase">Colour</p>
            <span className="text-xs text-muted-foreground">{selectedColor}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {colors.map((color) => {
              const hasStock = variants.some(
                (variant) => variant.color === color.name && variant.stock > 0,
              );
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => handleColorChange(color.name)}
                  disabled={!hasStock}
                  className={cn(
                    "relative size-9 rounded-full border-2 border-white ring-1 ring-border transition-all hover:scale-105 disabled:cursor-not-allowed disabled:opacity-35",
                    selectedColor === color.name && "ring-2 ring-ink",
                  )}
                  style={{ backgroundColor: color.hex ?? "#d4d4d8" }}
                  aria-label={color.name}
                  title={color.name}
                >
                  {selectedColor === color.name ? (
                    <Check className="absolute inset-0 m-auto size-4 text-white drop-shadow" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {sizes.length > 0 ? (
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold tracking-[0.08em] text-ink uppercase">Size</p>
            <span className="text-xs text-muted-foreground">Select a size</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {sizes.map((size) => {
              const variant = colorVariants.find((entry) => entry.size === size);
              const available = Boolean(variant && variant.stock > 0);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleSizeChange(size)}
                  disabled={!available}
                  className={cn(
                    "min-w-11 rounded-lg border border-border bg-white px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:border-dashed disabled:text-muted-foreground/50",
                    selectedSize === size && "border-ink bg-ink text-white hover:border-ink",
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="mt-6 flex items-center gap-3">
        <div className="flex h-11 items-center rounded-lg border border-border">
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            disabled={quantity <= 1}
            className="grid h-full w-10 place-items-center text-ink disabled:opacity-30"
            aria-label="Decrease quantity"
          >
            <Minus className="size-3.5" />
          </button>
          <span className="w-8 text-center text-sm font-medium tabular-nums">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.min(stock || 1, value + 1))}
            disabled={quantity >= Math.max(1, stock)}
            className="grid h-full w-10 place-items-center text-ink disabled:opacity-30"
            aria-label="Increase quantity"
          >
            <Plus className="size-3.5" />
          </button>
        </div>
        <p className={cn("text-xs text-muted-foreground", lowStock && "font-medium text-amber-600")}>
          {!inStock
            ? "Out of stock"
            : lowStock
              ? `Only ${stock} left in this option`
              : `${stock} in stock · ships in 24h`}
        </p>
      </div>

      <div className="mt-5 flex gap-2">
        <Button
          type="button"
          onClick={() => handleAdd(false)}
          disabled={!inStock}
          className="h-12 flex-1 gap-2 text-sm font-semibold"
        >
          <ShoppingBag className="size-4" />
          Add to bag
        </Button>
        <Button
          type="button"
          onClick={() => handleAdd(true)}
          disabled={!inStock}
          variant="outline"
          className="h-12 flex-1 gap-2 border-ink text-sm font-semibold text-ink hover:bg-ink hover:text-white"
        >
          <Zap className="size-4" />
          Buy now
        </Button>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={handleWishlist}
          className={cn(
            "flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-border text-xs font-medium text-ink transition-colors hover:border-ink",
            wishlisted && "border-destructive/40 bg-destructive/5 text-destructive",
          )}
        >
          <Heart className={cn("size-4", wishlisted && "fill-current")} />
          {wishlisted ? "Saved" : "Save"}
        </button>
        <button
          type="button"
          onClick={handleCompare}
          className={cn(
            "flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-border text-xs font-medium text-ink transition-colors hover:border-ink",
            comparing && "border-primary/40 bg-primary/5 text-primary",
          )}
        >
          <Scale className="size-4" />
          {comparing ? "In compare" : "Compare"}
        </button>
        <Link
          href="/wishlist"
          className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-border text-xs font-medium text-ink transition-colors hover:border-ink"
        >
          View saved
        </Link>
      </div>

      <div className="mt-6 grid gap-3 rounded-xl border border-border bg-white p-4 sm:grid-cols-2">
        <div className="flex items-start gap-2.5">
          <Truck className="mt-0.5 size-4 shrink-0 text-primary" />
          <div>
            <p className="text-xs font-semibold text-ink">Free express shipping</p>
            <p className="mt-0.5 text-[0.68rem] text-muted-foreground">
              Arrives in 2–4 business days
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
          <div>
            <p className="text-xs font-semibold text-ink">7-day easy returns</p>
            <p className="mt-0.5 text-[0.68rem] text-muted-foreground">
              Free pickup, instant refund
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Heart, Minus, Plus, Scale, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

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
      variants
        .filter((variant) => variant.color)
        .map((variant) => [variant.color!, variant.colorHex]),
    ),
    ([name, hex]) => ({ name, hex }),
  );
  const firstAvailable = variants.find((variant) => variant.stock > 0) ?? variants[0] ?? null;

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
  const wishlisted = hydrated && wishlistItems.some((entry) => entry.productId === product.id);
  const comparing = hydrated && compareItems.some((entry) => entry.productId === product.id);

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
    <div className="lg:sticky lg:top-28">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-[0.6rem] tracking-[0.26em] text-stone uppercase">
          {product.brand}
        </span>
        {flashSale ? (
          <span className="text-[0.58rem] tracking-[0.18em] text-clay uppercase">
            {flashSale.title} — −{flashSale.discountPercent}%
          </span>
        ) : null}
      </div>

      <h1 className="mt-3 font-heading text-[2.4rem] leading-[1.02] sm:text-[3rem]">
        {product.name}
      </h1>

      <div className="mt-5 flex flex-wrap items-baseline gap-3">
        <span className="text-lg tabular-nums">{formatCurrency(effectivePrice)}</span>
        {compareAt && compareAt > effectivePrice ? (
          <>
            <span className="text-sm tabular-nums text-stone line-through">
              {formatCurrency(compareAt)}
            </span>
            <span className="text-[0.58rem] tracking-[0.18em] text-clay uppercase">
              Save {discount}%
            </span>
          </>
        ) : null}
        <span className="text-[0.6rem] tracking-[0.14em] text-stone uppercase">
          Taxes included
        </span>
      </div>

      {colors.length > 0 ? (
        <div className="mt-9">
          <div className="flex items-baseline justify-between">
            <p className="eyebrow text-stone">Colour</p>
            <span className="text-[0.68rem] text-ink">{selectedColor}</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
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
                    "relative size-7 rounded-full ring-1 ring-ink/20 ring-offset-2 ring-offset-background transition-all hover:scale-110 disabled:cursor-not-allowed disabled:opacity-30",
                    selectedColor === color.name && "ring-2 ring-ink",
                  )}
                  style={{ backgroundColor: color.hex ?? "#d4d4d8" }}
                  aria-label={color.name}
                  aria-pressed={selectedColor === color.name}
                  title={color.name}
                >
                  {selectedColor === color.name ? (
                    <Check className="absolute inset-0 m-auto size-3.5 text-white drop-shadow" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {sizes.length > 0 ? (
        <div className="mt-8">
          <div className="flex items-baseline justify-between">
            <p className="eyebrow text-stone">Size</p>
            <Link
              href="/faq#sizing"
              className="link-underline text-[0.6rem] tracking-[0.16em] text-stone uppercase hover:text-ink"
            >
              Size guide
            </Link>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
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
                    "min-w-12 border border-ink/20 px-3 py-2.5 text-[0.72rem] tracking-[0.08em] text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:border-dashed disabled:text-stone/50",
                    selectedSize === size && "border-ink bg-ink text-ivory hover:border-ink",
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="mt-8 flex items-center justify-between gap-4">
        <div className="flex h-12 items-center border border-ink/20">
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            disabled={quantity <= 1}
            className="grid h-full w-11 place-items-center text-ink disabled:opacity-30"
            aria-label="Decrease quantity"
          >
            <Minus className="size-3" />
          </button>
          <span className="w-8 text-center text-sm tabular-nums">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.min(stock || 1, value + 1))}
            disabled={quantity >= Math.max(1, stock)}
            className="grid h-full w-11 place-items-center text-ink disabled:opacity-30"
            aria-label="Increase quantity"
          >
            <Plus className="size-3" />
          </button>
        </div>
        <p
          className={cn(
            "text-[0.62rem] tracking-[0.16em] uppercase",
            lowStock ? "text-clay" : "text-stone",
          )}
        >
          {!inStock
            ? "Sold out"
            : lowStock
              ? `Only ${stock} left`
              : `In stock · ships in 24h`}
        </p>
      </div>

      <button
        type="button"
        onClick={() => handleAdd(false)}
        disabled={!inStock}
        className="mt-5 inline-flex h-13 w-full items-center justify-center gap-2 bg-ink py-4 text-[0.66rem] tracking-[0.24em] text-ivory uppercase transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ShoppingBag className="size-3.5 stroke-[1.4]" />
        Add to bag
      </button>

      <button
        type="button"
        onClick={() => handleAdd(true)}
        disabled={!inStock}
        className="mt-2 inline-flex h-13 w-full items-center justify-center border border-ink/25 py-4 text-[0.66rem] tracking-[0.24em] uppercase transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
      >
        Buy now
      </button>

      <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-ink/10 pt-5">
        <button
          type="button"
          onClick={handleWishlist}
          className={cn(
            "inline-flex items-center gap-2 text-[0.62rem] tracking-[0.18em] uppercase transition-colors hover:text-ink",
            wishlisted ? "text-destructive" : "text-stone",
          )}
        >
          <Heart className={cn("size-3.5 stroke-[1.4]", wishlisted && "fill-current")} />
          {wishlisted ? "Saved" : "Save"}
        </button>
        <button
          type="button"
          onClick={handleCompare}
          className={cn(
            "inline-flex items-center gap-2 text-[0.62rem] tracking-[0.18em] uppercase transition-colors hover:text-ink",
            comparing ? "text-ink" : "text-stone",
          )}
        >
          <Scale className="size-3.5 stroke-[1.4]" />
          {comparing ? "Comparing" : "Compare"}
        </button>
        <Link
          href="/wishlist"
          className="inline-flex items-center gap-2 text-[0.62rem] tracking-[0.18em] text-stone uppercase transition-colors hover:text-ink"
        >
          Wishlist
        </Link>
      </div>

      <dl className="mt-6 space-y-3 border-t border-ink/10 pt-5 text-[0.72rem]">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-stone">Shipping</dt>
          <dd className="text-ink">Complimentary express, 2–4 days</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-stone">Returns</dt>
          <dd className="text-ink">7 days, free collection</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-stone">Reference</dt>
          <dd className="text-ink">{selectedVariant?.sku ?? "—"}</dd>
        </div>
      </dl>
    </div>
  );
}

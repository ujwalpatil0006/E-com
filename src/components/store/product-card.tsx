"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useHydrated } from "@/hooks/use-hydrated";
import { discountPercent, formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ProductCard as ProductCardData } from "@/server/repositories/catalog";
import { useCartStore } from "@/stores/cart-store";
import { useUIStore } from "@/stores/ui-store";
import { useWishlistStore } from "@/stores/wishlist-store";

export function ProductCard({
  product,
  className,
  priority = false,
  priceOverride,
}: {
  product: ProductCardData;
  className?: string;
  priority?: boolean;
  priceOverride?: number;
}) {
  const hydrated = useHydrated();
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useUIStore((state) => state.openCart);
  const wishlistItems = useWishlistStore((state) => state.items);
  const toggleWishlist = useWishlistStore((state) => state.toggle);
  const wishlisted = hydrated && wishlistItems.some((item) => item.productId === product.id);
  const effectivePrice = priceOverride ?? product.price;
  const compareAt = priceOverride ? product.price : product.compareAtPrice;
  const discount = discountPercent(effectivePrice, compareAt);
  const [quickView, setQuickView] = useState(false);

  const label = product.isNewArrival
    ? "New"
    : product.isTrending
      ? "Most wanted"
      : discount > 0
        ? `−${discount}%`
        : null;

  function handleWishlist(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();

    toggleWishlist({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      image: product.image,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
    });

    toast.success(wishlisted ? "Removed from wishlist" : "Saved to wishlist", {
      description: product.name,
    });
  }

  function addToBag() {
    if (!product.defaultVariant || product.defaultVariant.stock <= 0) {
      toast.error("This piece is currently out of stock");
      return;
    }

    addItem(
      {
        productId: product.id,
        variantId: product.defaultVariant.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        image: product.image,
        variantLabel: product.defaultVariant.label,
        price: effectivePrice,
        compareAtPrice: product.compareAtPrice,
        maxStock: product.defaultVariant.stock,
      },
      1,
    );

    setQuickView(false);
    openCart();
  }

  return (
    <div className={cn("group relative", className)}>
      <div className="relative aspect-[3/4] overflow-hidden bg-muted">
        <Link
          href={`/product/${product.slug}`}
          className="absolute inset-0 z-10"
          aria-label={product.name}
        >
          <span className="sr-only">{product.name}</span>
        </Link>

        <Image
          src={product.image}
          alt={product.name}
          fill
          priority={priority}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
        />

        {label ? (
          <span className="absolute top-3 left-3 z-20 text-[0.58rem] tracking-[0.24em] text-ink uppercase mix-blend-normal">
            {label}
          </span>
        ) : null}

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className={cn(
            "absolute top-2.5 right-2.5 z-20 grid size-9 place-items-center bg-transparent text-ink/80 transition-all duration-300 hover:text-ink focus-visible:text-ink sm:opacity-0 sm:group-hover:opacity-100",
            wishlisted && "text-destructive sm:opacity-100",
          )}
        >
          <Heart className={cn("size-[1.05rem] stroke-[1.3]", wishlisted && "fill-current")} />
        </button>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 translate-y-full p-3 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 max-sm:hidden">
          <button
            type="button"
            onClick={() => setQuickView(true)}
            className="pointer-events-auto w-full border border-ink/15 bg-ivory/95 py-2.5 text-[0.6rem] tracking-[0.22em] uppercase backdrop-blur transition-colors hover:bg-ivory"
          >
            Quick view
          </button>
        </div>

        {!product.inStock ? (
          <span className="absolute inset-x-0 bottom-0 z-20 bg-ivory/90 py-2 text-center text-[0.58rem] tracking-[0.22em] uppercase">
            Sold out
          </span>
        ) : null}
      </div>

      <div className="mt-4 flex flex-col gap-2.5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate text-[0.55rem] tracking-[0.26em] text-stone uppercase">
            {product.brand}
          </p>
          <div className="flex shrink-0 items-baseline gap-2 tabular-nums">
            {compareAt && compareAt > effectivePrice ? (
              <span className="text-[0.68rem] text-stone/70 line-through">
                {formatCurrency(compareAt)}
              </span>
            ) : null}
            <span className="text-[0.85rem] text-ink">{formatCurrency(effectivePrice)}</span>
          </div>
        </div>

        <Link href={`/product/${product.slug}`} className="block">
          <h3 className="line-clamp-2 min-h-[2.7em] font-heading text-[1rem] leading-snug text-ink">
            {product.name}
          </h3>
        </Link>

        {product.colors.length ? (
          <div className="flex items-center justify-between gap-3 border-t border-ink/10 pt-2.5">
            <div className="flex items-center gap-1.5">
              {product.colors.slice(0, 4).map((color) => (
                <span
                  key={color.name}
                  title={color.name}
                  aria-label={color.name}
                  className="size-2.5 rounded-full ring-1 ring-ink/15 ring-offset-1 ring-offset-background"
                  style={{ backgroundColor: color.hex ?? "#d4d4d8" }}
                />
              ))}
              {product.colors.length > 4 ? (
                <span className="text-[0.55rem] text-stone">+{product.colors.length - 4}</span>
              ) : null}
            </div>
            <span className="shrink-0 text-[0.55rem] tracking-[0.16em] text-stone uppercase">
              {product.colors.length} {product.colors.length === 1 ? "colour" : "colours"}
            </span>
          </div>
        ) : null}
      </div>

      <Dialog open={quickView} onOpenChange={setQuickView}>
        <DialogContent
          showCloseButton={false}
          className="max-w-3xl gap-0 overflow-hidden border-ink/10 bg-ivory p-0"
        >
          <DialogTitle className="sr-only">{product.name} quick view</DialogTitle>
          <div className="grid sm:grid-cols-2">
            <div className="relative aspect-[3/4] bg-muted sm:aspect-auto sm:min-h-[480px]">
              <Image
                src={product.image}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 100vw, 380px"
                className="object-cover"
              />
            </div>
            <div className="relative flex flex-col justify-center p-6 sm:p-9">
              <button
                type="button"
                onClick={() => setQuickView(false)}
                aria-label="Close quick view"
                className="absolute top-4 right-4 grid size-8 place-items-center text-ink/60 transition-colors hover:text-ink"
              >
                <X className="size-4" />
              </button>

              <p className="text-[0.58rem] tracking-[0.22em] text-stone uppercase">
                {product.brand}
              </p>
              <h3 className="mt-2 font-heading text-[1.9rem] leading-tight">{product.name}</h3>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-base tabular-nums">{formatCurrency(effectivePrice)}</span>
                {compareAt && compareAt > effectivePrice ? (
                  <span className="text-xs tabular-nums text-stone line-through">
                    {formatCurrency(compareAt)}
                  </span>
                ) : null}
              </div>

              {product.colors.length ? (
                <div className="mt-6">
                  <p className="eyebrow text-stone">Colour</p>
                  <div className="mt-3 flex items-center gap-2">
                    {product.colors.map((color) => (
                      <span
                        key={color.name}
                        title={color.name}
                        className="size-4 rounded-full ring-1 ring-ink/20 ring-offset-2 ring-offset-ivory"
                        style={{ backgroundColor: color.hex ?? "#d4d4d8" }}
                      />
                    ))}
                  </div>
                </div>
              ) : null}

              {product.sizes.length ? (
                <div className="mt-5">
                  <p className="eyebrow text-stone">Sizes</p>
                  <p className="mt-2 text-xs tracking-[0.1em] text-ink/80">
                    {product.sizes.join(" · ")}
                  </p>
                </div>
              ) : null}

              <div className="mt-7 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={addToBag}
                  disabled={!product.inStock}
                  className="inline-flex h-11 items-center justify-center gap-2 bg-ink px-6 text-[0.64rem] tracking-[0.22em] text-ivory uppercase transition-opacity hover:opacity-85 disabled:opacity-40"
                >
                  <ShoppingBag className="size-3.5 stroke-[1.4]" />
                  {product.inStock ? "Add to bag" : "Sold out"}
                </button>
                <Link
                  href={`/product/${product.slug}`}
                  className="link-underline mx-auto mt-1 text-[0.62rem] tracking-[0.2em] uppercase"
                >
                  View full details
                </Link>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

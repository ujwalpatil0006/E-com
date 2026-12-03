"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, Plus, ShoppingBag, Star } from "lucide-react";
import { toast } from "sonner";

import { useHydrated } from "@/hooks/use-hydrated";
import { discountPercent, formatCompact, formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ProductCard as ProductCardData } from "@/server/repositories/catalog";
import { useCartStore } from "@/stores/cart-store";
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
  const wishlistItems = useWishlistStore((state) => state.items);
  const toggleWishlist = useWishlistStore((state) => state.toggle);
  const wishlisted = hydrated && wishlistItems.some((item) => item.productId === product.id);
  const effectivePrice = priceOverride ?? product.price;
  const compareAt = priceOverride ? product.price : product.compareAtPrice;
  const discount = discountPercent(effectivePrice, compareAt);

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

  function handleQuickAdd(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();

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

    toast.success("Added to bag", { description: product.name });
  }

  return (
    <Link
      href={`/product/${product.slug}`}
      className={cn("group block", className)}
      aria-label={product.name}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted">
        <Image
          src={product.image}
          alt={product.name}
          fill
          priority={priority}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <Image
          src={product.hoverImage}
          alt=""
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />

        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
          {product.isNewArrival ? (
            <span className="rounded-full bg-white/95 px-2 py-1 text-[0.6rem] font-semibold tracking-[0.08em] text-ink uppercase backdrop-blur">
              New
            </span>
          ) : null}
          {discount > 0 ? (
            <span className="rounded-full bg-destructive px-2 py-1 text-[0.6rem] font-semibold text-white">
              −{discount}%
            </span>
          ) : null}
          {product.isTrending && !product.isNewArrival ? (
            <span className="rounded-full bg-ink/90 px-2 py-1 text-[0.6rem] font-semibold tracking-[0.08em] text-white uppercase backdrop-blur">
              Trending
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className={cn(
            "absolute top-2.5 right-2.5 grid size-8 place-items-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur transition-all hover:scale-105 hover:bg-white",
            wishlisted && "text-destructive",
          )}
        >
          <Heart className={cn("size-4", wishlisted && "fill-current")} />
        </button>

        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={!product.inStock}
          className="absolute right-2.5 bottom-2.5 left-2.5 flex h-9 translate-y-2 items-center justify-center gap-2 rounded-lg bg-ink/92 text-xs font-semibold text-white opacity-0 backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-60 max-sm:translate-y-0 max-sm:opacity-100"
        >
          {product.inStock ? (
            <>
              <ShoppingBag className="size-3.5" />
              Quick add
            </>
          ) : (
            "Out of stock"
          )}
        </button>
      </div>

      <div className="mt-3 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[0.65rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            {product.brand}
          </p>
          <span className="flex shrink-0 items-center gap-1 text-[0.68rem] text-muted-foreground">
            <Star className="size-3 fill-amber-400 text-amber-400" />
            {product.ratingAvg.toFixed(1)}
            <span className="hidden sm:inline">({formatCompact(product.ratingCount)})</span>
          </span>
        </div>
        <h3 className="line-clamp-1 text-sm font-medium text-ink transition-colors group-hover:text-primary">
          {product.name}
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-ink">{formatCurrency(effectivePrice)}</span>
          {compareAt && compareAt > effectivePrice ? (
            <span className="text-xs text-muted-foreground line-through">
              {formatCurrency(compareAt)}
            </span>
          ) : null}
        </div>
        <div className="flex items-center justify-between pt-0.5">
          <div className="flex items-center gap-1">
            {product.colors.slice(0, 4).map((color) => (
              <span
                key={color.name}
                title={color.name}
                className="size-2.5 rounded-full border border-black/10"
                style={{ backgroundColor: color.hex ?? "#d4d4d8" }}
              />
            ))}
            {product.colors.length > 4 ? (
              <span className="text-[0.6rem] text-muted-foreground">+{product.colors.length - 4}</span>
            ) : null}
          </div>
          <span className="flex items-center gap-1 text-[0.62rem] text-muted-foreground">
            <Plus className="size-2.5" />
            {formatCompact(product.soldCount)} sold
          </span>
        </div>
      </div>
    </Link>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";
import { formatCurrency } from "@/lib/format";
import type { ProductCard as ProductCardData } from "@/server/repositories/catalog";
import { useWishlistStore } from "@/stores/wishlist-store";

export function WishlistView({ recommendations }: { recommendations: ProductCardData[] }) {
  const hydrated = useHydrated();
  const items = useWishlistStore((state) => state.items);
  const remove = useWishlistStore((state) => state.remove);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        <div className="h-8 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="aspect-[4/5] animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[0.65rem] tracking-[0.24em] text-primary uppercase">
            Saved for later
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Wishlist
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {items.length ? `${items.length} saved ${items.length === 1 ? "piece" : "pieces"}` : "Your saved pieces will appear here"}
          </p>
        </div>
        {items.length ? (
          <Button
            variant="outline"
            className="h-9 px-4 text-xs"
            render={
              <Link href="/shop">
                Continue shopping
                <ArrowRight className="size-3.5" />
              </Link>
            }
          />
        ) : null}
      </div>

      {items.length ? (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.productId} className="group">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted">
                <Link href={`/product/${item.slug}`} className="absolute inset-0">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    remove(item.productId);
                    toast.success("Removed from wishlist", { description: item.name });
                  }}
                  className="absolute top-2.5 right-2.5 grid size-8 place-items-center rounded-full bg-white/90 text-destructive shadow-sm backdrop-blur transition-colors hover:bg-white"
                  aria-label="Remove from wishlist"
                >
                  <Trash2 className="size-4" />
                </button>
                <div className="absolute right-2.5 bottom-2.5 left-2.5 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100 max-sm:opacity-100">
                  <Button
                    className="h-9 flex-1 gap-1.5 text-xs"
                    render={
                      <Link href={`/product/${item.slug}`}>
                        <ShoppingBag className="size-3.5" />
                        Choose options
                      </Link>
                    }
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-9 bg-white"
                    onClick={() => {
                      remove(item.productId);
                      toast.success("Removed from wishlist");
                    }}
                    aria-label="Remove"
                  >
                    <Heart className="size-4 fill-current text-destructive" />
                  </Button>
                </div>
              </div>
              <div className="mt-3">
                <p className="text-[0.62rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  {item.brand}
                </p>
                <Link
                  href={`/product/${item.slug}`}
                  className="mt-0.5 line-clamp-1 text-sm font-medium text-ink hover:text-primary"
                >
                  {item.name}
                </Link>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-sm font-semibold text-ink">
                    {formatCurrency(item.price)}
                  </span>
                  {item.compareAtPrice && item.compareAtPrice > item.price ? (
                    <span className="text-xs text-muted-foreground line-through">
                      {formatCurrency(item.compareAtPrice)}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-6 py-20 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-muted">
            <Heart className="size-7 text-muted-foreground" />
          </span>
          <h2 className="mt-5 font-heading text-xl font-semibold text-ink">
            No saved pieces yet
          </h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Tap the heart on any product to keep it here. We will notify you if the price drops.
          </p>
          <Button
            className="mt-5 h-10 px-5"
            render={
              <Link href="/shop">
                Discover the collection
                <ArrowRight className="size-4" />
              </Link>
            }
          />
        </div>
      )}

      {recommendations.length ? (
        <div className="mt-14 border-t border-border pt-10">
          <h2 className="font-heading text-2xl font-semibold text-ink">You might also love</h2>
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

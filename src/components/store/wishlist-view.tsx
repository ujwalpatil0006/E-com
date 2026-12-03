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
            <div key={item} className="aspect-[4/5] animate-pulse rounded-sm bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-8">
        <div>
          <p className="eyebrow text-stone">Saved for later</p>
          <h1 className="display-md mt-3">Wishlist</h1>
          <p className="mt-2 text-[0.68rem] tracking-[0.14em] text-stone uppercase">
            {items.length
              ? `${items.length} saved ${items.length === 1 ? "piece" : "pieces"}`
              : "Your saved pieces will appear here"}
          </p>
        </div>
        {items.length ? (
          <Link
            href="/shop"
            className="link-underline inline-flex items-center gap-2 text-[0.64rem] tracking-[0.22em] uppercase"
          >
            Continue shopping
            <ArrowRight className="size-3.5 stroke-[1.4]" />
          </Link>
        ) : null}
      </div>

      {items.length ? (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.productId} className="group">
              <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-muted">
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
                  className="absolute top-2.5 right-2.5 grid size-8 place-items-center rounded-full bg-card/90 text-destructive shadow-sm backdrop-blur transition-colors hover:bg-card"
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
                    className="h-9 w-9 bg-card"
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
        <div className="mt-10 flex flex-col items-center justify-center border border-ink/10 px-6 py-24 text-center">
          <Heart className="size-6 stroke-[1.2] text-stone" />
          <h2 className="mt-6 font-heading text-[1.9rem]">No saved pieces yet</h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-stone">
            Tap the heart on any piece to keep it here. We will let you know if it returns or the
            price changes.
          </p>
          <Link
            href="/shop"
            className="mt-8 inline-flex h-11 items-center gap-2 bg-ink px-7 text-[0.64rem] tracking-[0.22em] text-ivory uppercase transition-opacity hover:opacity-85"
          >
            Discover the collection
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      )}

      {recommendations.length ? (
        <div className="mt-20 border-t border-ink/10 pt-12">
          <h2 className="font-heading text-[1.8rem]">You might also love</h2>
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

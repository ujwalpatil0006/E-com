import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Home, SearchX } from "lucide-react";

import { ProductCard } from "@/components/store/product-card";
import { ShopFilters } from "@/components/store/shop-filters";
import { ShopToolbar } from "@/components/store/shop-toolbar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getCatalogFacets, getProducts } from "@/server/repositories/catalog";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse the full VELORA collection of fashion, footwear, technology and accessories.",
};

type SearchParams = Record<string, string | string[] | undefined>;

const sorts = ["newest", "popular", "rating", "price-asc", "price-desc"] as const;
type Sort = (typeof sorts)[number];

function readValues(params: SearchParams, key: string) {
  const value = params[key];
  return Array.isArray(value) ? value : value ? [value] : [];
}

function readNumber(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : undefined;
  const categorySlugs = readValues(params, "category");
  const brandSlugs = readValues(params, "brand");
  const sizes = readValues(params, "size");
  const colors = readValues(params, "color");
  const minPrice = readNumber(params.minPrice);
  const maxPrice = readNumber(params.maxPrice);
  const minRating = readNumber(params.rating);
  const sort = sorts.includes(params.sort as Sort) ? (params.sort as Sort) : "newest";
  const page = readNumber(params.page) ?? 1;

  const [{ products, total, pageCount }, facets] = await Promise.all([
    getProducts({
      q,
      categories: categorySlugs,
      brands: brandSlugs,
      sizes,
      colors,
      minPrice,
      maxPrice,
      minRating,
      inStock: params.stock === "1",
      sort,
      page,
    }),
    getCatalogFacets(),
  ]);

  const activeCategories = facets.categories.filter((category) =>
    categorySlugs.includes(category.slug),
  );
  const title =
    activeCategories.length === 1
      ? activeCategories[0].name
      : activeCategories.length > 1
        ? "Curated selection"
        : q
          ? `Results for “${q}”`
          : "All pieces";

  function pageHref(target: number) {
    const next = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (key === "page" || value === undefined) return;
      if (Array.isArray(value)) value.forEach((entry) => next.append(key, entry));
      else next.set(key, value);
    });
    if (target > 1) next.set("page", String(target));
    const query = next.toString();
    return query ? `/shop?${query}` : "/shop";
  }

  const pageNumbers = Array.from({ length: pageCount }, (_, index) => index + 1).filter(
    (number) => number === 1 || number === pageCount || Math.abs(number - page) <= 1,
  );

  return (
    <div>
      <div className="border-b border-border bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-9 sm:px-6 lg:px-10 lg:py-12">
          <nav className="flex items-center gap-1.5 text-[0.68rem] text-muted-foreground">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-ink">
              <Home className="size-3" />
              Home
            </Link>
            <ChevronRight className="size-3" />
            <Link href="/shop" className="hover:text-ink">
              Shop
            </Link>
            {activeCategories.length === 1 ? (
              <>
                <ChevronRight className="size-3" />
                <span className="text-ink">{activeCategories[0].name}</span>
              </>
            ) : null}
          </nav>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[0.65rem] tracking-[0.24em] text-primary uppercase">
                The collection
              </p>
              <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                {title}
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                {q
                  ? `Showing pieces matching your search. Refine with filters to find the exact fit.`
                  : "Considered pieces across fashion, footwear, technology and beauty. Filter by size, colour, brand and price."}
              </p>
            </div>
            <p className="hidden text-sm text-muted-foreground sm:block">
              {total} {total === 1 ? "result" : "results"}
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        <div className="grid gap-6 lg:grid-cols-[236px_1fr] lg:gap-10">
          <ShopFilters facets={facets} />

          <div>
            <ShopToolbar total={total} facets={facets} />

            {products.length ? (
              <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
                {products.map((product, index) => (
                  <ProductCard key={product.id} product={product} priority={index < 4} />
                ))}
              </div>
            ) : (
              <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-6 py-20 text-center">
                <span className="grid size-14 place-items-center rounded-full bg-muted">
                  <SearchX className="size-6 text-muted-foreground" />
                </span>
                <h2 className="mt-5 font-heading text-xl font-semibold text-ink">
                  Nothing matches yet
                </h2>
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  Try removing a filter or searching for a broader term.
                </p>
                <Button
                  className="mt-5 h-9 px-4"
                  render={<Link href="/shop">Clear all filters</Link>}
                />
              </div>
            )}

            {pageCount > 1 ? (
              <nav className="mt-12 flex items-center justify-center gap-1.5" aria-label="Pagination">
                <Link
                  href={pageHref(Math.max(1, page - 1))}
                  aria-disabled={page === 1}
                  className={cn(
                    "grid size-9 place-items-center rounded-md border border-border text-ink transition-colors hover:border-ink",
                    page === 1 && "pointer-events-none opacity-40",
                  )}
                >
                  <ChevronLeft className="size-4" />
                </Link>
                {pageNumbers.map((number, index) => {
                  const previous = pageNumbers[index - 1];
                  return (
                    <span key={number} className="flex items-center gap-1.5">
                      {previous && number - previous > 1 ? (
                        <span className="px-1 text-xs text-muted-foreground">…</span>
                      ) : null}
                      <Link
                        href={pageHref(number)}
                        aria-current={number === page ? "page" : undefined}
                        className={cn(
                          "grid size-9 place-items-center rounded-md border border-border text-sm text-ink transition-colors hover:border-ink",
                          number === page && "border-ink bg-ink text-white hover:border-ink",
                        )}
                      >
                        {number}
                      </Link>
                    </span>
                  );
                })}
                <Link
                  href={pageHref(Math.min(pageCount, page + 1))}
                  aria-disabled={page === pageCount}
                  className={cn(
                    "grid size-9 place-items-center rounded-md border border-border text-ink transition-colors hover:border-ink",
                    page === pageCount && "pointer-events-none opacity-40",
                  )}
                >
                  <ChevronRight className="size-4" />
                </Link>
              </nav>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

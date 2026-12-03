import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";

import { EditorialImage } from "@/components/motion/editorial-image";
import { Reveal } from "@/components/motion/reveal";
import { ProductCard } from "@/components/store/product-card";
import { ShopFilters } from "@/components/store/shop-filters";
import { ShopToolbar } from "@/components/store/shop-toolbar";
import { cn } from "@/lib/utils";
import { getCatalogFacets, getProducts } from "@/server/repositories/catalog";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Browse the full VELORA collection — ready-to-wear, footwear, accessories and objects, produced in small runs.",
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
  const single = activeCategories.length === 1 ? activeCategories[0] : null;
  const title = single
    ? single.name
    : activeCategories.length > 1
      ? "Curated selection"
      : q
        ? `“${q}”`
        : "The collection";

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
      {single?.image ? (
        <section className="relative h-[46svh] min-h-[340px] w-full overflow-hidden bg-ink text-ivory">
          <EditorialImage
            src={single.image}
            alt={single.name}
            sizes="100vw"
            priority
            parallax={false}
            className="absolute inset-0 h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-ink/30" />
          <div className="container-page relative flex h-full flex-col justify-end pb-10">
            <nav
              aria-label="Breadcrumb"
              className="absolute top-8 left-0 flex items-center gap-2 px-5 text-[0.6rem] tracking-[0.22em] text-ivory/70 uppercase sm:px-8 lg:px-12"
            >
              <Link href="/" className="hover:text-ivory">
                Home
              </Link>
              <span aria-hidden>/</span>
              <Link href="/shop" className="hover:text-ivory">
                Shop
              </Link>
            </nav>
            <p className="eyebrow text-ivory/70">
              {single._count.products} pieces — available now
            </p>
            <h1 className="display-lg mt-4">{single.name}</h1>
            {single.description ? (
              <p className="mt-4 max-w-md text-sm leading-relaxed text-ivory/70">
                {single.description}
              </p>
            ) : null}
          </div>
        </section>
      ) : (
        <section className="border-b border-ink/10">
          <div className="container-page pt-10 pb-12 lg:pt-14 lg:pb-16">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-[0.6rem] tracking-[0.22em] text-stone uppercase"
            >
              <Link href="/" className="transition-colors hover:text-ink">
                Home
              </Link>
              <span aria-hidden>/</span>
              <span className="text-ink">Shop</span>
            </nav>
            <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow text-stone">Autumn — Winter 2026</p>
                <h1 className="display-lg mt-4">{title}</h1>
              </div>
              <p className="text-[0.68rem] tracking-[0.18em] text-stone uppercase">
                {total} {total === 1 ? "piece" : "pieces"}
              </p>
            </div>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-stone">
              {q
                ? "Pieces matching your search. Refine with the filters to find the exact fit."
                : "Ready-to-wear, footwear and objects — produced in small runs with the ateliers who have dressed the house from the beginning."}
            </p>
          </div>
        </section>
      )}

      <div className="container-page py-10 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[240px_1fr] lg:gap-16">
          <ShopFilters facets={facets} />

          <div>
            <ShopToolbar total={total} facets={facets} />

            {products.length ? (
              <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:grid-cols-3 lg:gap-x-6 xl:grid-cols-4">
                {products.map((product, index) => (
                  <Reveal key={product.id} delay={(index % 4) * 0.05} amount={0.1}>
                    <ProductCard product={product} priority={index < 4} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <div className="mt-10 flex flex-col items-center justify-center border border-ink/10 px-6 py-24 text-center">
                <SearchX className="size-6 stroke-[1.2] text-stone" />
                <h2 className="mt-6 font-heading text-2xl">Nothing matches yet</h2>
                <p className="mt-2 max-w-sm text-sm text-stone">
                  Try removing a filter, or search for a broader term.
                </p>
                <Link
                  href="/shop"
                  className="mt-8 inline-flex h-11 items-center bg-ink px-7 text-[0.64rem] tracking-[0.22em] text-ivory uppercase transition-opacity hover:opacity-85"
                >
                  Clear all filters
                </Link>
              </div>
            )}

            {pageCount > 1 ? (
              <nav
                className="mt-16 flex items-center justify-center gap-2"
                aria-label="Pagination"
              >
                <Link
                  href={pageHref(Math.max(1, page - 1))}
                  aria-disabled={page === 1}
                  className={cn(
                    "grid size-9 place-items-center border border-ink/15 text-ink transition-colors hover:border-ink",
                    page === 1 && "pointer-events-none opacity-30",
                  )}
                >
                  <span aria-hidden>←</span>
                </Link>
                {pageNumbers.map((number, index) => {
                  const previous = pageNumbers[index - 1];
                  return (
                    <span key={number} className="flex items-center gap-2">
                      {previous && number - previous > 1 ? (
                        <span className="px-1 text-xs text-stone">…</span>
                      ) : null}
                      <Link
                        href={pageHref(number)}
                        aria-current={number === page ? "page" : undefined}
                        className={cn(
                          "grid size-9 place-items-center border border-ink/15 text-[0.72rem] tabular-nums text-ink transition-colors hover:border-ink",
                          number === page && "border-ink bg-ink text-ivory hover:border-ink",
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
                    "grid size-9 place-items-center border border-ink/15 text-ink transition-colors hover:border-ink",
                    page === pageCount && "pointer-events-none opacity-30",
                  )}
                >
                  <span aria-hidden>→</span>
                </Link>
              </nav>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown } from "lucide-react";

import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

type Facets = {
  categories: { id: string; name: string; slug: string; _count: { products: number } }[];
  brands: { id: string; name: string; slug: string; _count: { products: number } }[];
  sizes: string[];
  colors: { name: string; hex: string | null }[];
  priceRange: { min: number; max: number };
};

const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "popular", label: "Most wanted" },
  { value: "rating", label: "Top rated" },
  { value: "price-asc", label: "Price · low to high" },
  { value: "price-desc", label: "Price · high to low" },
];

export function ShopFilters({ facets }: { facets: Facets }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    category: true,
    price: true,
    brand: true,
    size: true,
    color: true,
    rating: false,
  });

  function pushParams(params: URLSearchParams) {
    params.delete("page");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function toggleParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    const values = params.getAll(key);

    params.delete(key);
    const next = values.includes(value)
      ? values.filter((entry) => entry !== value)
      : [...values, value];
    next.forEach((entry) => params.append(key, entry));

    pushParams(params);
  }

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    pushParams(params);
  }

  function clearAll() {
    const params = new URLSearchParams();
    const q = searchParams.get("q");
    const sort = searchParams.get("sort");
    if (q) params.set("q", q);
    if (sort) params.set("sort", sort);
    pushParams(params);
  }

  const activeCount =
    searchParams.getAll("category").length +
    searchParams.getAll("brand").length +
    searchParams.getAll("size").length +
    searchParams.getAll("color").length +
    (searchParams.get("minPrice") || searchParams.get("maxPrice") ? 1 : 0) +
    (searchParams.get("rating") ? 1 : 0) +
    (searchParams.get("stock") ? 1 : 0);

  const section = (key: string) =>
    setOpenSections((current) => ({ ...current, [key]: !current[key] }));

  const content = (
    <div>
      <div className="flex items-center justify-between border-b border-ink pb-4">
        <p className="eyebrow">Filter</p>
        {activeCount > 0 ? (
          <button
            type="button"
            onClick={clearAll}
            className="link-underline text-[0.6rem] tracking-[0.18em] text-stone uppercase hover:text-ink"
          >
            Clear ({activeCount})
          </button>
        ) : null}
      </div>

      <FilterSection
        title="Category"
        open={openSections.category}
        onToggle={() => section("category")}
      >
        <div className="space-y-2.5">
          {facets.categories.map((category) => {
            const checked = searchParams.getAll("category").includes(category.slug);
            return (
              <label
                key={category.id}
                className="flex cursor-pointer items-center gap-3 text-[0.8rem] text-ink/80 transition-colors hover:text-ink"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleParam("category", category.slug)}
                  className="size-3 accent-ink"
                />
                <span className="flex-1">{category.name}</span>
                <span className="text-[0.6rem] tabular-nums text-stone">
                  {category._count.products}
                </span>
              </label>
            );
          })}
        </div>
      </FilterSection>

      <FilterSection title="Price" open={openSections.price} onToggle={() => section("price")}>
        <PriceFilter
          key={`${searchParams.get("minPrice")}-${searchParams.get("maxPrice")}`}
          min={searchParams.get("minPrice") ?? ""}
          max={searchParams.get("maxPrice") ?? ""}
          rangeMin={Math.floor(facets.priceRange.min / 100)}
          rangeMax={Math.ceil(facets.priceRange.max / 100)}
          onApply={(minValue, maxValue) => {
            const params = new URLSearchParams(searchParams.toString());
            if (minValue) params.set("minPrice", minValue);
            else params.delete("minPrice");
            if (maxValue) params.set("maxPrice", maxValue);
            else params.delete("maxPrice");
            pushParams(params);
          }}
        />
        <p className="mt-3 text-[0.6rem] tracking-[0.08em] text-stone uppercase">
          {formatCurrency(facets.priceRange.min)} — {formatCurrency(facets.priceRange.max)}
        </p>
      </FilterSection>

      <FilterSection title="House" open={openSections.brand} onToggle={() => section("brand")}>
        <div className="space-y-2.5">
          {facets.brands.map((brand) => {
            const checked = searchParams.getAll("brand").includes(brand.slug);
            return (
              <label
                key={brand.id}
                className="flex cursor-pointer items-center gap-3 text-[0.8rem] text-ink/80 transition-colors hover:text-ink"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleParam("brand", brand.slug)}
                  className="size-3 accent-ink"
                />
                <span className="flex-1">{brand.name}</span>
                <span className="text-[0.6rem] tabular-nums text-stone">
                  {brand._count.products}
                </span>
              </label>
            );
          })}
        </div>
      </FilterSection>

      <FilterSection title="Size" open={openSections.size} onToggle={() => section("size")}>
        <div className="flex flex-wrap gap-1.5">
          {facets.sizes.map((size) => {
            const checked = searchParams.getAll("size").includes(size);
            return (
              <button
                key={size}
                type="button"
                onClick={() => toggleParam("size", size)}
                className={cn(
                  "min-w-9 border border-ink/15 px-2.5 py-1.5 text-[0.68rem] tracking-[0.08em] text-ink transition-colors hover:border-ink",
                  checked && "border-ink bg-ink text-ivory hover:border-ink",
                )}
              >
                {size}
              </button>
            );
          })}
        </div>
      </FilterSection>

      <FilterSection title="Colour" open={openSections.color} onToggle={() => section("color")}>
        <div className="flex flex-wrap gap-2.5">
          {facets.colors.map((color) => {
            const checked = searchParams.getAll("color").includes(color.name);
            return (
              <button
                key={color.name}
                type="button"
                title={color.name}
                onClick={() => toggleParam("color", color.name)}
                className={cn(
                  "size-6 rounded-full ring-1 ring-ink/20 ring-offset-2 ring-offset-background transition-all hover:scale-110",
                  checked && "ring-2 ring-ink",
                )}
                style={{ backgroundColor: color.hex ?? "#d4d4d8" }}
                aria-label={color.name}
                aria-pressed={checked}
              />
            );
          })}
        </div>
      </FilterSection>

      <FilterSection
        title="Rating & availability"
        open={openSections.rating}
        onToggle={() => section("rating")}
      >
        <div className="space-y-2">
          {[4, 3, 2].map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() =>
                setParam(
                  "rating",
                  searchParams.get("rating") === String(rating) ? null : String(rating),
                )
              }
              className={cn(
                "flex w-full items-center justify-between py-1 text-[0.78rem] text-ink/75 hover:text-ink",
                searchParams.get("rating") === String(rating) && "text-ink",
              )}
            >
              <span>{rating}★ & above</span>
              <span className="text-[0.6rem] text-stone">and up</span>
            </button>
          ))}
          <label className="flex cursor-pointer items-center gap-3 pt-2 text-[0.78rem] text-ink/80">
            <input
              type="checkbox"
              checked={searchParams.get("stock") === "1"}
              onChange={(event) => setParam("stock", event.target.checked ? "1" : null)}
              className="size-3 accent-ink"
            />
            In stock only
          </label>
        </div>
      </FilterSection>
    </div>
  );

  return (
    <>
      <aside className="sticky top-28 hidden max-h-[calc(100svh-9rem)] self-start overflow-y-auto pr-2 lg:block">
        {content}
      </aside>

      <details className="group border-y border-ink/10 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between py-4">
          <span className="eyebrow">Filter{activeCount ? ` (${activeCount})` : ""}</span>
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
        </summary>
        <div className="pb-6">{content}</div>
      </details>
    </>
  );
}

function FilterSection({
  title,
  open,
  onToggle,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-ink/10 py-4">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-[0.62rem] tracking-[0.22em] text-ink uppercase"
      >
        {title}
        <span aria-hidden className="text-stone">
          {open ? "−" : "+"}
        </span>
      </button>
      {open ? <div className="mt-4">{children}</div> : null}
    </div>
  );
}

function PriceFilter({
  min,
  max,
  rangeMin,
  rangeMax,
  onApply,
}: {
  min: string;
  max: string;
  rangeMin: number;
  rangeMax: number;
  onApply: (min: string, max: string) => void;
}) {
  const [values, setValues] = useState({ min, max });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onApply(values.min, values.max);
      }}
      className="space-y-3"
    >
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={0}
          value={values.min}
          onChange={(event) => setValues((current) => ({ ...current, min: event.target.value }))}
          placeholder={String(rangeMin)}
          className="h-9 w-full border border-ink/15 bg-transparent px-2.5 text-xs text-ink outline-none focus:border-ink"
          aria-label="Minimum price"
        />
        <span className="text-xs text-stone">to</span>
        <input
          type="number"
          min={0}
          value={values.max}
          onChange={(event) => setValues((current) => ({ ...current, max: event.target.value }))}
          placeholder={String(rangeMax)}
          className="h-9 w-full border border-ink/15 bg-transparent px-2.5 text-xs text-ink outline-none focus:border-ink"
          aria-label="Maximum price"
        />
      </div>
      <button
        type="submit"
        className="h-9 w-full border border-ink text-[0.6rem] tracking-[0.22em] uppercase transition-colors hover:bg-ink hover:text-ivory"
      >
        Apply
      </button>
    </form>
  );
}

export { sortOptions };

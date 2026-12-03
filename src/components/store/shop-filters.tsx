"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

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
  { value: "newest", label: "Newest first" },
  { value: "popular", label: "Most popular" },
  { value: "rating", label: "Top rated" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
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
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
          <SlidersHorizontal className="size-4" />
          Filters
          {activeCount > 0 ? (
            <span className="grid size-5 place-items-center rounded-full bg-primary text-[0.6rem] text-white">
              {activeCount}
            </span>
          ) : null}
        </p>
        {activeCount > 0 ? (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-ink hover:underline"
          >
            Clear all
          </button>
        ) : null}
      </div>

      <FilterSection
        title="Category"
        open={openSections.category}
        onToggle={() => section("category")}
      >
        <div className="space-y-2">
          {facets.categories.map((category) => {
            const checked = searchParams.getAll("category").includes(category.slug);
            return (
              <label
                key={category.id}
                className="flex cursor-pointer items-center gap-2 text-sm text-ink/80"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleParam("category", category.slug)}
                  className="size-3.5 rounded border-border accent-[var(--primary)]"
                />
                <span className="flex-1">{category.name}</span>
                <span className="text-[0.65rem] text-muted-foreground">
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
        <p className="mt-2 text-[0.65rem] text-muted-foreground">
          Range {formatCurrency(facets.priceRange.min)} – {formatCurrency(facets.priceRange.max)}
        </p>
      </FilterSection>

      <FilterSection title="Brand" open={openSections.brand} onToggle={() => section("brand")}>
        <div className="space-y-2">
          {facets.brands.map((brand) => {
            const checked = searchParams.getAll("brand").includes(brand.slug);
            return (
              <label
                key={brand.id}
                className="flex cursor-pointer items-center gap-2 text-sm text-ink/80"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleParam("brand", brand.slug)}
                  className="size-3.5 rounded border-border accent-[var(--primary)]"
                />
                <span className="flex-1">{brand.name}</span>
                <span className="text-[0.65rem] text-muted-foreground">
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
                  "min-w-9 rounded-md border border-border px-2 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink",
                  checked && "border-ink bg-ink text-white hover:border-ink",
                )}
              >
                {size}
              </button>
            );
          })}
        </div>
      </FilterSection>

      <FilterSection title="Colour" open={openSections.color} onToggle={() => section("color")}>
        <div className="flex flex-wrap gap-2">
          {facets.colors.map((color) => {
            const checked = searchParams.getAll("color").includes(color.name);
            return (
              <button
                key={color.name}
                type="button"
                title={color.name}
                onClick={() => toggleParam("color", color.name)}
                className={cn(
                  "size-7 rounded-full border-2 border-white ring-1 ring-border transition-transform hover:scale-110",
                  checked && "ring-2 ring-ink",
                )}
                style={{ backgroundColor: color.hex ?? "#d4d4d8" }}
                aria-label={color.name}
              />
            );
          })}
        </div>
      </FilterSection>

      <FilterSection title="Rating & stock" open={openSections.rating} onToggle={() => section("rating")}>
        <div className="space-y-2">
          {[4, 3, 2].map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() =>
                setParam("rating", searchParams.get("rating") === String(rating) ? null : String(rating))
              }
              className={cn(
                "flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm text-ink/80 hover:bg-muted",
                searchParams.get("rating") === String(rating) && "bg-muted font-medium text-ink",
              )}
            >
              <span>{rating}★ & above</span>
              <span className="text-[0.65rem] text-muted-foreground">and up</span>
            </button>
          ))}
          <label className="flex cursor-pointer items-center gap-2 pt-1 text-sm text-ink/80">
            <input
              type="checkbox"
              checked={searchParams.get("stock") === "1"}
              onChange={(event) => setParam("stock", event.target.checked ? "1" : null)}
              className="size-3.5 rounded border-border accent-[var(--primary)]"
            />
            In stock only
          </label>
        </div>
      </FilterSection>
    </div>
  );

  return (
    <>
      <aside className="sticky top-24 hidden self-start rounded-xl border border-border bg-white p-5 lg:block">
        {content}
      </aside>

      <details className="group rounded-xl border border-border bg-white lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 text-sm font-semibold text-ink">
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="size-4" />
            Filters
            {activeCount > 0 ? (
              <span className="grid size-5 place-items-center rounded-full bg-primary text-[0.6rem] text-white">
                {activeCount}
              </span>
            ) : null}
          </span>
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
        </summary>
        <div className="border-t border-border p-4">{content}</div>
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
    <div className="border-t border-border pt-4">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between text-xs font-semibold tracking-[0.08em] text-ink uppercase"
      >
        {title}
        <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} />
      </button>
      {open ? <div className="mt-3">{children}</div> : null}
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
      className="space-y-2"
    >
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={0}
          value={values.min}
          onChange={(event) => setValues((current) => ({ ...current, min: event.target.value }))}
          placeholder={String(rangeMin)}
          className="h-8 w-full rounded-md border border-border bg-white px-2 text-xs text-ink outline-none focus:border-primary"
          aria-label="Minimum price"
        />
        <span className="text-xs text-muted-foreground">to</span>
        <input
          type="number"
          min={0}
          value={values.max}
          onChange={(event) => setValues((current) => ({ ...current, max: event.target.value }))}
          placeholder={String(rangeMax)}
          className="h-8 w-full rounded-md border border-border bg-white px-2 text-xs text-ink outline-none focus:border-primary"
          aria-label="Maximum price"
        />
      </div>
      <button
        type="submit"
        className="h-8 w-full rounded-md border border-border text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-muted"
      >
        Apply price
      </button>
    </form>
  );
}

export { sortOptions };

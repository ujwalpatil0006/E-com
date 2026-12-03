"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { sortOptions } from "@/components/store/shop-filters";
import { formatCurrency } from "@/lib/format";

type Facets = {
  categories: { name: string; slug: string }[];
  brands: { name: string; slug: string }[];
};

export function ShopToolbar({ total, facets }: { total: number; facets: Facets }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const sort = searchParams.get("sort") ?? "newest";

  function push(params: URLSearchParams) {
    params.delete("page");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function remove(key: string, value?: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      const remaining = params.getAll(key).filter((entry) => entry !== value);
      params.delete(key);
      remaining.forEach((entry) => params.append(key, entry));
    } else {
      params.delete(key);
    }
    push(params);
  }

  const chips: { key: string; value?: string; label: string }[] = [];

  searchParams.getAll("category").forEach((slug) => {
    chips.push({
      key: "category",
      value: slug,
      label: facets.categories.find((entry) => entry.slug === slug)?.name ?? slug,
    });
  });
  searchParams.getAll("brand").forEach((slug) => {
    chips.push({
      key: "brand",
      value: slug,
      label: facets.brands.find((entry) => entry.slug === slug)?.name ?? slug,
    });
  });
  searchParams.getAll("size").forEach((size) =>
    chips.push({ key: "size", value: size, label: `Size ${size}` }),
  );
  searchParams.getAll("color").forEach((color) =>
    chips.push({ key: "color", value: color, label: color }),
  );

  const min = searchParams.get("minPrice");
  const max = searchParams.get("maxPrice");
  if (min || max) {
    chips.push({
      key: "price",
      label:
        min && max
          ? `${formatCurrency(Number(min) * 100)} – ${formatCurrency(Number(max) * 100)}`
          : min
            ? `Over ${formatCurrency(Number(min) * 100)}`
            : `Under ${formatCurrency(Number(max) * 100)}`,
    });
  }

  const rating = searchParams.get("rating");
  if (rating) chips.push({ key: "rating", label: `${rating}★ & up` });
  if (searchParams.get("stock")) chips.push({ key: "stock", label: "In stock" });

  const query = searchParams.get("q");
  if (query) chips.push({ key: "q", label: `“${query}”` });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-4">
        <p className="text-[0.66rem] tracking-[0.18em] text-stone uppercase">
          {total} {total === 1 ? "piece" : "pieces"}
        </p>
        <label className="flex items-center gap-3 text-[0.66rem] tracking-[0.18em] text-stone uppercase">
          Sort
          <span className="relative">
            <select
              value={sort}
              onChange={(event) => {
                const params = new URLSearchParams(searchParams.toString());
                params.set("sort", event.target.value);
                push(params);
              }}
              className="appearance-none border-b border-ink/25 bg-transparent pr-6 pb-1 text-[0.66rem] tracking-[0.18em] text-ink uppercase outline-none transition-colors hover:border-ink focus:border-ink"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <span
              aria-hidden
              className="pointer-events-none absolute top-0 right-0 text-[0.6rem] leading-none text-stone"
            >
              ▾
            </span>
          </span>
        </label>
      </div>

      {chips.length ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {chips.map((chip) => (
            <button
              key={`${chip.key}-${chip.value ?? chip.label}`}
              type="button"
              onClick={() => {
                if (chip.key === "price") {
                  const params = new URLSearchParams(searchParams.toString());
                  params.delete("minPrice");
                  params.delete("maxPrice");
                  push(params);
                } else {
                  remove(chip.key, chip.value);
                }
              }}
              className="group inline-flex items-center gap-1.5 text-[0.62rem] tracking-[0.16em] text-ink uppercase"
            >
              <span className="border-b border-ink/40 pb-0.5 transition-colors group-hover:border-ink">
                {chip.label}
              </span>
              <span aria-hidden className="text-stone transition-colors group-hover:text-ink">
                ×
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              const params = new URLSearchParams();
              const q = searchParams.get("q");
              const sortValue = searchParams.get("sort");
              if (q) params.set("q", q);
              if (sortValue) params.set("sort", sortValue);
              push(params);
            }}
            className="text-[0.62rem] tracking-[0.16em] text-stone uppercase hover:text-ink"
          >
            Clear all
          </button>
        </div>
      ) : null}
    </div>
  );
}

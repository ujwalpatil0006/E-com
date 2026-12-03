"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";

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
  searchParams.getAll("size").forEach((size) => chips.push({ key: "size", value: size, label: `Size ${size}` }));
  searchParams.getAll("color").forEach((color) => chips.push({ key: "color", value: color, label: color }));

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
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-ink">{total}</span>{" "}
          {total === 1 ? "piece" : "pieces"}
        </p>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          Sort by
          <select
            value={sort}
            onChange={(event) => {
              const params = new URLSearchParams(searchParams.toString());
              params.set("sort", event.target.value);
              push(params);
            }}
            className="h-8 rounded-md border border-border bg-white px-2 text-xs font-medium text-ink outline-none focus:border-primary"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {chips.length ? (
        <div className="flex flex-wrap items-center gap-1.5">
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
              className="inline-flex items-center gap-1 rounded-full border border-border bg-white py-1 pr-1.5 pl-2.5 text-[0.68rem] font-medium text-ink transition-colors hover:border-ink"
            >
              {chip.label}
              <span className="grid size-4 place-items-center rounded-full bg-muted">
                <X className="size-2.5" />
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

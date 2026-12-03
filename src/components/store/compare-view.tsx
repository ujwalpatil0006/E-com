"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Plus, Scale, Trash2 } from "lucide-react";

import { RatingStars } from "@/components/store/rating-stars";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";
import { formatCompact, formatCurrency } from "@/lib/format";
import { COMPARE_LIMIT, useCompareStore } from "@/stores/compare-store";

type CompareProduct = {
  id: string;
  name: string;
  slug: string;
  brand: string;
  category: string;
  price: number;
  compareAtPrice: number | null;
  ratingAvg: number;
  ratingCount: number;
  image: string;
  colors: { name: string; hex: string | null }[];
  sizes: string[];
  stock: number;
  features: string[];
  specs: Record<string, string>;
  warranty: string | null;
  shortDescription: string | null;
};

export function CompareView() {
  const hydrated = useHydrated();
  const items = useCompareStore((state) => state.items);
  const remove = useCompareStore((state) => state.remove);
  const clear = useCompareStore((state) => state.clear);
  const [products, setProducts] = useState<CompareProduct[]>([]);
  const [error, setError] = useState(false);
  const ids = items.map((item) => item.productId);

  useEffect(() => {
    if (!ids.length) return;

    const controller = new AbortController();

    fetch(`/api/compare?ids=${ids.join(",")}`, { signal: controller.signal })
      .then((response) => response.json())
      .then((data: { products?: CompareProduct[] }) => {
        setProducts(data.products ?? []);
        setError(false);
      })
      .catch((cause: Error) => {
        if (cause.name !== "AbortError") setError(true);
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join(",")]);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        <div className="h-8 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-8 h-80 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  const visible = products.filter((product) =>
    items.some((item) => item.productId === product.id),
  );
  const specKeys = Array.from(
    new Set(visible.flatMap((product) => Object.keys(product.specs))),
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[0.65rem] tracking-[0.24em] text-primary uppercase">
            Side by side
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Compare
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {items.length} of {COMPARE_LIMIT} pieces selected
          </p>
        </div>
        <div className="flex items-center gap-2">
          {items.length ? (
            <button
              type="button"
              onClick={clear}
              className="text-xs text-muted-foreground underline-offset-4 hover:text-destructive hover:underline"
            >
              Clear all
            </button>
          ) : null}
          {items.length < COMPARE_LIMIT ? (
            <Button
              variant="outline"
              className="h-9 px-4 text-xs"
              render={
                <Link href="/shop">
                  <Plus className="size-3.5" />
                  Add another
                </Link>
              }
            />
          ) : null}
        </div>
      </div>

      {!items.length ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-6 py-20 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-muted">
            <Scale className="size-7 text-muted-foreground" />
          </span>
          <h2 className="mt-5 font-heading text-xl font-semibold text-ink">
            Nothing to compare yet
          </h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Add up to four pieces from any product page and compare price, fit, materials and
            details side by side.
          </p>
          <Button
            className="mt-5 h-10 px-5"
            render={
              <Link href="/shop">
                Browse pieces
                <ArrowRight className="size-4" />
              </Link>
            }
          />
        </div>
      ) : error ? (
        <p className="mt-8 rounded-xl border border-destructive/20 bg-destructive/5 p-6 text-sm text-destructive">
          Could not load the comparison. Please refresh and try again.
        </p>
      ) : !visible.length ? (
        <div className="mt-8 h-80 animate-pulse rounded-xl bg-muted" />
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl border border-border bg-white">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead>
              <tr>
                <th className="w-36 border-b border-border p-4 text-left align-top">
                  <span className="text-xs font-medium text-muted-foreground">Product</span>
                </th>
                {visible.map((product) => (
                  <th
                    key={product.id}
                    className="min-w-52 border-b border-l border-border p-4 text-left align-top"
                  >
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          remove(product.id);
                          setProducts((current) =>
                            current.filter((entry) => entry.id !== product.id),
                          );
                        }}
                        className="absolute top-0 right-0 z-10 grid size-7 place-items-center rounded-full bg-white/90 text-muted-foreground shadow-sm hover:text-destructive"
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                      <Link href={`/product/${product.slug}`} className="block">
                        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-muted">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes="220px"
                            className="object-cover"
                          />
                        </div>
                        <p className="mt-2.5 text-[0.62rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                          {product.brand}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-sm font-medium text-ink">
                          {product.name}
                        </p>
                      </Link>
                      <p className="mt-1.5 text-base font-semibold text-ink">
                        {formatCurrency(product.price)}
                      </p>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <Row label="Rating">
                {visible.map((product) => (
                  <Cell key={product.id}>
                    <div className="flex items-center gap-2">
                      <RatingStars rating={product.ratingAvg} size="xs" />
                      <span className="text-xs text-muted-foreground">
                        {product.ratingAvg.toFixed(1)} ({formatCompact(product.ratingCount)})
                      </span>
                    </div>
                  </Cell>
                ))}
              </Row>
              <Row label="Category">
                {visible.map((product) => (
                  <Cell key={product.id}>{product.category}</Cell>
                ))}
              </Row>
              <Row label="Availability">
                {visible.map((product) => (
                  <Cell key={product.id}>
                    {product.stock > 0 ? (
                      <span className="font-medium text-emerald-600">In stock</span>
                    ) : (
                      <span className="text-muted-foreground">Out of stock</span>
                    )}
                  </Cell>
                ))}
              </Row>
              <Row label="Colours">
                {visible.map((product) => (
                  <Cell key={product.id}>
                    <div className="flex flex-wrap gap-1.5">
                      {product.colors.map((color) => (
                        <span
                          key={color.name}
                          title={color.name}
                          className="size-4 rounded-full border border-black/10"
                          style={{ backgroundColor: color.hex ?? "#d4d4d8" }}
                        />
                      ))}
                    </div>
                  </Cell>
                ))}
              </Row>
              <Row label="Sizes">
                {visible.map((product) => (
                  <Cell key={product.id}>
                    {product.sizes.length ? product.sizes.join(", ") : "One size"}
                  </Cell>
                ))}
              </Row>
              <Row label="Highlights">
                {visible.map((product) => (
                  <Cell key={product.id}>
                    <ul className="space-y-1 text-xs text-muted-foreground">
                      {product.features.slice(0, 4).map((feature) => (
                        <li key={feature}>• {feature}</li>
                      ))}
                    </ul>
                  </Cell>
                ))}
              </Row>
              {specKeys.map((key) => (
                <Row key={key} label={key}>
                  {visible.map((product) => (
                    <Cell key={product.id}>{product.specs[key] ?? "—"}</Cell>
                  ))}
                </Row>
              ))}
              <Row label="Warranty">
                {visible.map((product) => (
                  <Cell key={product.id}>{product.warranty ?? "Standard returns"}</Cell>
                ))}
              </Row>
              <tr>
                <td className="border-t border-border p-4" />
                {visible.map((product) => (
                  <td key={product.id} className="border-t border-l border-border p-4">
                    <Button
                      className="h-9 w-full gap-1.5 text-xs"
                      render={
                        <Link href={`/product/${product.slug}`}>
                          Choose options
                          <ArrowRight className="size-3.5" />
                        </Link>
                      }
                    />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr>
      <th className="border-t border-border p-4 text-left align-top text-xs font-medium text-muted-foreground">
        {label}
      </th>
      {children}
    </tr>
  );
}

function Cell({ children }: { children: React.ReactNode }) {
  return (
    <td className="border-t border-l border-border p-4 align-top text-sm text-ink/85">
      {children}
    </td>
  );
}

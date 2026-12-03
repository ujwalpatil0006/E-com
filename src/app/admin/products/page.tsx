import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";

import { formatCurrency } from "@/lib/format";
import { requireAdmin } from "@/lib/guards";
import { cn } from "@/lib/utils";
import { getAdminProducts } from "@/server/repositories/admin";

export const metadata: Metadata = {
  title: "Admin products",
  description: "Manage the VELORA catalogue.",
};

const statusTabs = ["all", "ACTIVE", "DRAFT", "ARCHIVED"];

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const status =
    params.status && statusTabs.includes(params.status) ? params.status : "all";
  const q = params.q?.trim() || undefined;
  const page = Math.max(1, Number(params.page) || 1);

  const { products, total, pageCount } = await getAdminProducts({ status, q, page });

  function pageHref(next: number) {
    const query = new URLSearchParams();
    if (status !== "all") query.set("status", status);
    if (q) query.set("q", q);
    query.set("page", String(next));
    return `/admin/products?${query.toString()}`;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[0.62rem] tracking-[0.22em] text-primary uppercase">
            Catalogue
          </p>
          <h1 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-ink">
            Products
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {total.toLocaleString("en-IN")} products in the catalogue
          </p>
        </div>
        <div className="flex items-center gap-2">
          <form method="get" className="flex items-center gap-2">
            {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
            <div className="relative">
              <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                name="q"
                defaultValue={q}
                placeholder="Search products"
                className="h-9 w-48 rounded-lg border border-border bg-white pr-3 pl-8 text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </div>
            <button
              type="submit"
              className="h-9 rounded-lg border border-border bg-white px-3 text-xs font-medium text-ink hover:border-primary/40"
            >
              Search
            </button>
          </form>
          <Link
            href="/admin/products/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-ink px-3 text-xs font-medium text-white hover:bg-ink/90"
          >
            <Plus className="size-3.5" />
            New product
          </Link>
        </div>
      </div>

      <div className="flex gap-1 rounded-lg border border-border bg-white p-1">
        {statusTabs.map((entry) => (
          <Link
            key={entry}
            href={`/admin/products${entry === "all" ? "" : `?status=${entry}`}${q ? `${entry === "all" ? "?" : "&"}q=${encodeURIComponent(q)}` : ""}`}
            className={cn(
              "rounded-md px-3 py-1.5 text-[0.68rem] font-medium capitalize transition-colors",
              status === entry
                ? "bg-ink text-white"
                : "text-muted-foreground hover:bg-muted hover:text-ink",
            )}
          >
            {entry.toLowerCase()}
          </Link>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-xs">
            <thead className="border-b border-border bg-muted/30 text-[0.6rem] font-medium tracking-[0.08em] text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-2.5">Product</th>
                <th className="px-4 py-2.5">Category</th>
                <th className="px-4 py-2.5">Price</th>
                <th className="px-4 py-2.5">Stock</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Sold</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {products.map((product) => {
                const stock = product.variants.reduce((sum, variant) => sum + variant.stock, 0);
                const image = product.images[0];
                return (
                  <tr key={product.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="relative size-9 shrink-0 overflow-hidden rounded-md bg-muted">
                          {image ? (
                            <Image
                              src={image.url}
                              alt={image.alt ?? product.name}
                              fill
                              sizes="36px"
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[220px] truncate font-medium text-ink">
                            {product.name}
                          </p>
                          <p className="text-[0.6rem] text-muted-foreground">
                            {product.brand.name} · {product._count.variants} variants
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{product.category.name}</td>
                    <td className="px-4 py-3 font-medium text-ink">
                      {formatCurrency(product.basePrice)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "font-medium",
                          stock === 0
                            ? "text-destructive"
                            : stock < 10
                              ? "text-amber-600"
                              : "text-ink",
                        )}
                      >
                        {stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-full border px-1.5 py-0.5 text-[0.55rem] font-medium",
                          product.status === "ACTIVE"
                            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700"
                            : product.status === "DRAFT"
                              ? "border-amber-500/20 bg-amber-500/10 text-amber-700"
                              : "border-border bg-muted text-muted-foreground",
                        )}
                      >
                        {product.status.toLowerCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{product._count.orderItems}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="text-[0.65rem] font-medium text-primary hover:underline"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {!products.length ? (
          <div className="px-4 py-16 text-center">
            <p className="text-sm font-medium text-ink">No products found</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Try another filter or add a new product.
            </p>
          </div>
        ) : null}
      </div>

      {pageCount > 1 ? (
        <div className="flex items-center justify-between">
          <p className="text-[0.65rem] text-muted-foreground">
            Page {page} of {pageCount}
          </p>
          <div className="flex gap-1">
            <Link
              href={pageHref(Math.max(1, page - 1))}
              className={cn(
                "grid size-7 place-items-center rounded-md border border-border bg-white",
                page === 1 && "pointer-events-none opacity-40",
              )}
              aria-label="Previous page"
            >
              <ChevronLeft className="size-3.5" />
            </Link>
            <Link
              href={pageHref(Math.min(pageCount, page + 1))}
              className={cn(
                "grid size-7 place-items-center rounded-md border border-border bg-white",
                page === pageCount && "pointer-events-none opacity-40",
              )}
              aria-label="Next page"
            >
              <ChevronRight className="size-3.5" />
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}

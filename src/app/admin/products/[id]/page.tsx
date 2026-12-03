import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";

import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/guards";
import { getAdminBrands, getAdminCategories, getAdminProduct } from "@/server/repositories/admin";

export const metadata: Metadata = {
  title: "Edit product",
  description: "Edit a VELORA product.",
};

function specsToText(specs: unknown) {
  if (!specs || typeof specs !== "object" || Array.isArray(specs)) return "";
  return Object.entries(specs as Record<string, unknown>)
    .map(([key, value]) => `${key}: ${String(value)}`)
    .join("\n");
}

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const [product, categories, brands] = await Promise.all([
    getAdminProduct(id),
    getAdminCategories(),
    getAdminBrands(),
  ]);

  if (!product) notFound();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-ink"
        >
          <ArrowLeft className="size-3.5" />
          All products
        </Link>
        <Link
          href={`/product/${product.slug}`}
          target="_blank"
          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
        >
          View storefront
          <ExternalLink className="size-3" />
        </Link>
      </div>
      <div>
        <p className="font-mono text-[0.62rem] tracking-[0.22em] text-primary uppercase">
          Catalogue
        </p>
        <h1 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-ink">
          {product.name}
        </h1>
      </div>
      <ProductForm
        categories={categories.map((category) => ({ id: category.id, name: category.name }))}
        brands={brands.map((brand) => ({ id: brand.id, name: brand.name }))}
        initial={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          shortDescription: product.shortDescription ?? "",
          categoryId: product.categoryId,
          brandId: product.brandId,
          basePrice: (product.basePrice / 100).toFixed(2),
          compareAtPrice: product.compareAtPrice
            ? (product.compareAtPrice / 100).toFixed(2)
            : "",
          status: product.status,
          isFeatured: product.isFeatured,
          isTrending: product.isTrending,
          isNewArrival: product.isNewArrival,
          tags: product.tags.join(", "),
          features: product.features.join("\n"),
          specs: specsToText(product.specs),
          warranty: product.warranty ?? "",
          images: product.images.map((image) => image.url).join("\n"),
          variants: product.variants.map((variant) => ({
            key: variant.id,
            id: variant.id,
            sku: variant.sku,
            size: variant.size ?? "",
            color: variant.color ?? "",
            colorHex: variant.colorHex ?? "",
            price: (variant.price / 100).toFixed(2),
            stock: String(variant.stock),
            isActive: variant.isActive,
          })),
        }}
      />
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/guards";
import { getAdminBrands, getAdminCategories } from "@/server/repositories/admin";

export const metadata: Metadata = {
  title: "New product",
  description: "Add a product to VELORA.",
};

export default async function NewProductPage() {
  await requireAdmin();
  const [categories, brands] = await Promise.all([getAdminCategories(), getAdminBrands()]);

  return (
    <div className="space-y-4">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-ink"
      >
        <ArrowLeft className="size-3.5" />
        All products
      </Link>
      <div>
        <p className="font-mono text-[0.62rem] tracking-[0.22em] text-primary uppercase">
          Catalogue
        </p>
        <h1 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-ink">
          New product
        </h1>
      </div>
      <ProductForm
        categories={categories.map((category) => ({ id: category.id, name: category.name }))}
        brands={brands.map((brand) => ({ id: brand.id, name: brand.name }))}
        initial={{
          name: "",
          slug: "",
          description: "",
          shortDescription: "",
          categoryId: categories[0]?.id ?? "",
          brandId: brands[0]?.id ?? "",
          basePrice: "",
          compareAtPrice: "",
          status: "ACTIVE",
          isFeatured: false,
          isTrending: false,
          isNewArrival: true,
          tags: "",
          features: "",
          specs: "",
          warranty: "",
          images: "",
          variants: [
            {
              key: "new-0",
              sku: "VELORA-001",
              size: "",
              color: "",
              colorHex: "",
              price: "",
              stock: "0",
              isActive: true,
            },
          ],
        }}
      />
    </div>
  );
}

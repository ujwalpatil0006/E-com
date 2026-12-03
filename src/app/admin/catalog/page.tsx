import type { Metadata } from "next";

import { TaxonomyPanel } from "@/components/admin/taxonomy-panel";
import { requireAdmin } from "@/lib/guards";
import { getAdminBrands, getAdminCategories } from "@/server/repositories/admin";

export const metadata: Metadata = {
  title: "Catalog",
  description: "Manage VELORA categories and brands.",
};

export default async function AdminCatalogPage() {
  await requireAdmin();
  const [categories, brands] = await Promise.all([getAdminCategories(), getAdminBrands()]);

  return (
    <div className="space-y-4">
      <div>
        <p className="font-mono text-[0.62rem] tracking-[0.22em] text-primary uppercase">
          Catalogue
        </p>
        <h1 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-ink">
          Categories & brands
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Organise how products appear across navigation and filters.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <TaxonomyPanel
          kind="category"
          items={categories.map((category) => ({
            id: category.id,
            name: category.name,
            slug: category.slug,
            description: category.description,
            productCount: category._count.products,
            isFeatured: category.isFeatured,
          }))}
        />
        <TaxonomyPanel
          kind="brand"
          items={brands.map((brand) => ({
            id: brand.id,
            name: brand.name,
            slug: brand.slug,
            description: brand.description,
            productCount: brand._count.products,
          }))}
        />
      </div>
    </div>
  );
}

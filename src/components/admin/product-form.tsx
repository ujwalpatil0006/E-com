"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Option = { id: string; name: string };

type VariantState = {
  key: string;
  id?: string;
  sku: string;
  size: string;
  color: string;
  colorHex: string;
  price: string;
  stock: string;
  isActive: boolean;
};

export type ProductFormInitial = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  categoryId: string;
  brandId: string;
  basePrice: string;
  compareAtPrice: string;
  status: "DRAFT" | "ACTIVE" | "ARCHIVED";
  isFeatured: boolean;
  isTrending: boolean;
  isNewArrival: boolean;
  tags: string;
  features: string;
  specs: string;
  warranty: string;
  images: string;
  variants: VariantState[];
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 160);
}

function newVariant(productSlug: string, index: number): VariantState {
  const base = productSlug ? productSlug.toUpperCase().replaceAll("-", "").slice(0, 14) : "VELORA";
  return {
    key: `new-${Date.now()}-${index}`,
    sku: `${base}-${String(index + 1).padStart(3, "0")}`,
    size: "",
    color: "",
    colorHex: "",
    price: "",
    stock: "0",
    isActive: true,
  };
}

export function ProductForm({
  initial,
  categories,
  brands,
}: {
  initial: ProductFormInitial;
  categories: Option[];
  brands: Option[];
}) {
  const router = useRouter();
  const editing = Boolean(initial.id);
  const [form, setForm] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof ProductFormInitial>(key: K, value: ProductFormInitial[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateVariant(index: number, patch: Partial<VariantState>) {
    setForm((current) => ({
      ...current,
      variants: current.variants.map((variant, position) =>
        position === index ? { ...variant, ...patch } : variant,
      ),
    }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    const images = form.images
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((url) => ({ url, alt: form.name }));

    const features = form.features
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const tags = form.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    const specs: Record<string, string> = {};
    form.specs
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .forEach((line) => {
        const [key, ...rest] = line.split(":");
        if (key?.trim() && rest.length) specs[key.trim()] = rest.join(":").trim();
      });

    if (!images.length) {
      setError("Add at least one image URL.");
      return;
    }
    if (!form.variants.length) {
      setError("Add at least one variant.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim(),
      shortDescription: form.shortDescription.trim(),
      categoryId: form.categoryId,
      brandId: form.brandId,
      basePrice: Math.round(Number(form.basePrice) * 100),
      compareAtPrice: form.compareAtPrice
        ? Math.round(Number(form.compareAtPrice) * 100)
        : null,
      status: form.status,
      isFeatured: form.isFeatured,
      isTrending: form.isTrending,
      isNewArrival: form.isNewArrival,
      tags,
      features,
      specs,
      warranty: form.warranty.trim(),
      images,
      variants: form.variants.map((variant) => ({
        id: variant.id,
        sku: variant.sku.trim(),
        size: variant.size.trim(),
        color: variant.color.trim(),
        colorHex: variant.colorHex.trim(),
        price: Math.round(Number(variant.price || form.basePrice) * 100),
        stock: Math.max(0, Math.round(Number(variant.stock) || 0)),
        isActive: variant.isActive,
      })),
    };

    setSaving(true);

    try {
      const response = await fetch(
        editing ? `/api/admin/products/${initial.id}` : "/api/admin/products",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Could not save this product.");
        setSaving(false);
        return;
      }

      toast.success(editing ? "Product updated" : "Product created");
      setSaving(false);

      if (editing) {
        router.refresh();
      } else {
        router.push(`/admin/products/${data.id}`);
        router.refresh();
      }
    } catch {
      setError("We couldn't reach the server. Please try again.");
      setSaving(false);
    }
  }

  async function archive() {
    if (!initial.id) return;
    if (!confirmArchive) {
      setConfirmArchive(true);
      return;
    }

    setArchiving(true);
    try {
      const response = await fetch(`/api/admin/products/${initial.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = await response.json();
        setError(data.error ?? "Could not archive this product.");
        setArchiving(false);
        return;
      }
      toast.success("Product archived");
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("We couldn't reach the server. Please try again.");
      setArchiving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <section className="space-y-3 rounded-xl border border-border bg-white p-4">
            <h2 className="font-heading text-base font-semibold text-ink">Details</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Product name" htmlFor="name">
                <Input
                  id="name"
                  value={form.name}
                  onChange={(event) => {
                    const value = event.target.value;
                    setForm((current) => ({
                      ...current,
                      name: value,
                      ...(!slugTouched ? { slug: slugify(value) } : {}),
                    }));
                  }}
                  required
                  minLength={3}
                />
              </Field>
              <Field label="Slug" htmlFor="slug">
                <Input
                  id="slug"
                  value={form.slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    set("slug", event.target.value);
                  }}
                  required
                  pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  className="font-mono text-xs"
                />
              </Field>
            </div>
            <Field label="Short description" htmlFor="shortDescription">
              <Input
                id="shortDescription"
                value={form.shortDescription}
                onChange={(event) => set("shortDescription", event.target.value)}
                maxLength={280}
                placeholder="One line shown on product cards"
              />
            </Field>
            <Field label="Full description" htmlFor="description">
              <Textarea
                id="description"
                value={form.description}
                onChange={(event) => set("description", event.target.value)}
                rows={5}
                required
                minLength={20}
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Category" htmlFor="categoryId">
                <select
                  id="categoryId"
                  value={form.categoryId}
                  onChange={(event) => set("categoryId", event.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-white px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  required
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Brand" htmlFor="brandId">
                <select
                  id="brandId"
                  value={form.brandId}
                  onChange={(event) => set("brandId", event.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-white px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  required
                >
                  <option value="">Select brand</option>
                  {brands.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Base price (₹)" htmlFor="basePrice">
                <Input
                  id="basePrice"
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.basePrice}
                  onChange={(event) => set("basePrice", event.target.value)}
                  required
                />
              </Field>
              <Field label="Compare-at (₹)" htmlFor="compareAtPrice">
                <Input
                  id="compareAtPrice"
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.compareAtPrice}
                  onChange={(event) => set("compareAtPrice", event.target.value)}
                  placeholder="Optional"
                />
              </Field>
              <Field label="Status" htmlFor="status">
                <select
                  id="status"
                  value={form.status}
                  onChange={(event) =>
                    set("status", event.target.value as ProductFormInitial["status"])
                  }
                  className="h-9 w-full rounded-lg border border-border bg-white px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="DRAFT">Draft</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </Field>
            </div>
            <Field label="Tags (comma separated)" htmlFor="tags">
              <Input
                id="tags"
                value={form.tags}
                onChange={(event) => set("tags", event.target.value)}
                placeholder="minimal, oversized, new"
              />
            </Field>
            <Field label="Warranty" htmlFor="warranty">
              <Input
                id="warranty"
                value={form.warranty}
                onChange={(event) => set("warranty", event.target.value)}
                placeholder="1-year manufacturing warranty"
              />
            </Field>
          </section>

          <section className="space-y-3 rounded-xl border border-border bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-semibold text-ink">Variants</h2>
              <Button
                type="button"
                variant="outline"
                className="h-7 gap-1 px-2 text-[0.65rem]"
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    variants: [
                      ...current.variants,
                      newVariant(current.slug, current.variants.length),
                    ],
                  }))
                }
              >
                <Plus className="size-3" />
                Add variant
              </Button>
            </div>
            <div className="space-y-2">
              {form.variants.map((variant, index) => (
                <div key={variant.key} className="rounded-lg border border-border p-2.5">
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    <Field label="SKU" htmlFor={`sku-${variant.key}`} compact>
                      <Input
                        id={`sku-${variant.key}`}
                        value={variant.sku}
                        onChange={(event) => updateVariant(index, { sku: event.target.value })}
                        required
                        className="font-mono text-[0.68rem]"
                      />
                    </Field>
                    <Field label="Size" htmlFor={`size-${variant.key}`} compact>
                      <Input
                        id={`size-${variant.key}`}
                        value={variant.size}
                        onChange={(event) => updateVariant(index, { size: event.target.value })}
                        placeholder="M"
                      />
                    </Field>
                    <Field label="Colour" htmlFor={`color-${variant.key}`} compact>
                      <Input
                        id={`color-${variant.key}`}
                        value={variant.color}
                        onChange={(event) => updateVariant(index, { color: event.target.value })}
                        placeholder="Ink"
                      />
                    </Field>
                    <Field label="Colour hex" htmlFor={`hex-${variant.key}`} compact>
                      <Input
                        id={`hex-${variant.key}`}
                        value={variant.colorHex}
                        onChange={(event) => updateVariant(index, { colorHex: event.target.value })}
                        placeholder="#0b0b12"
                        className="font-mono text-[0.68rem]"
                      />
                    </Field>
                    <Field label="Price (₹)" htmlFor={`price-${variant.key}`} compact>
                      <Input
                        id={`price-${variant.key}`}
                        type="number"
                        min={0}
                        step="0.01"
                        value={variant.price}
                        onChange={(event) => updateVariant(index, { price: event.target.value })}
                        placeholder="Uses base price"
                      />
                    </Field>
                    <Field label="Stock" htmlFor={`stock-${variant.key}`} compact>
                      <Input
                        id={`stock-${variant.key}`}
                        type="number"
                        min={0}
                        value={variant.stock}
                        onChange={(event) => updateVariant(index, { stock: event.target.value })}
                        required
                      />
                    </Field>
                    <label className="flex items-end gap-1.5 pb-1 text-[0.65rem] text-muted-foreground">
                      <input
                        type="checkbox"
                        checked={variant.isActive}
                        onChange={(event) =>
                          updateVariant(index, { isActive: event.target.checked })
                        }
                        className="size-3.5 accent-primary"
                      />
                      Active
                    </label>
                    <div className="flex items-end justify-end pb-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          setForm((current) => ({
                            ...current,
                            variants: current.variants.filter((_, position) => position !== index),
                          }))
                        }
                        disabled={form.variants.length === 1}
                        className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-[0.65rem] text-destructive hover:bg-destructive/5 disabled:opacity-40"
                      >
                        <Trash2 className="size-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3 rounded-xl border border-border bg-white p-4">
            <h2 className="font-heading text-base font-semibold text-ink">Content</h2>
            <Field label="Features (one per line)" htmlFor="features">
              <Textarea
                id="features"
                value={form.features}
                onChange={(event) => set("features", event.target.value)}
                rows={3}
                placeholder={"Breathable organic cotton\nRelaxed unisex fit"}
              />
            </Field>
            <Field label="Specs (key: value per line)" htmlFor="specs">
              <Textarea
                id="specs"
                value={form.specs}
                onChange={(event) => set("specs", event.target.value)}
                rows={3}
                className="font-mono text-xs"
                placeholder={"Material: 100% organic cotton\nFit: Relaxed"}
              />
            </Field>
            <Field label="Image URLs (one per line)" htmlFor="images">
              <Textarea
                id="images"
                value={form.images}
                onChange={(event) => set("images", event.target.value)}
                rows={3}
                required
                className="font-mono text-[0.68rem]"
                placeholder={"https://images.unsplash.com/photo-...\nhttps://images.unsplash.com/photo-..."}
              />
            </Field>
            <p className="text-[0.62rem] text-muted-foreground">
              Use Unsplash or Cloudinary URLs. The first image becomes the cover.
            </p>
          </section>
        </div>

        <div className="space-y-4">
          <section className="space-y-3 rounded-xl border border-border bg-white p-4">
            <h2 className="font-heading text-sm font-semibold text-ink">Merchandising</h2>
            <Checkbox
              label="Featured on homepage"
              checked={form.isFeatured}
              onChange={(value) => set("isFeatured", value)}
            />
            <Checkbox
              label="Trending"
              checked={form.isTrending}
              onChange={(value) => set("isTrending", value)}
            />
            <Checkbox
              label="New arrival"
              checked={form.isNewArrival}
              onChange={(value) => set("isNewArrival", value)}
            />
          </section>

          {error ? (
            <p className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-xs text-destructive">
              {error}
            </p>
          ) : null}

          <section className="space-y-2 rounded-xl border border-border bg-white p-4">
            <Button type="submit" className="h-9 w-full gap-1.5 text-xs" disabled={saving}>
              {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
              {editing ? "Save changes" : "Create product"}
            </Button>
            {editing ? (
              <Button
                type="button"
                variant="outline"
                onClick={archive}
                disabled={archiving}
                className={cn(
                  "h-9 w-full gap-1.5 text-xs",
                  confirmArchive && "border-destructive/40 text-destructive",
                )}
              >
                {archiving ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Archive className="size-3.5" />
                )}
                {confirmArchive ? "Click again to archive" : "Archive product"}
              </Button>
            ) : null}
          </section>
        </div>
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  children,
  compact,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <div className="space-y-1">
      <Label htmlFor={htmlFor} className={cn("text-[0.68rem]", compact && "text-[0.62rem]")}>
        {label}
      </Label>
      {children}
    </div>
  );
}

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-xs text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-3.5 accent-primary"
      />
      {label}
    </label>
  );
}

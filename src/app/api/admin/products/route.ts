import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/guards";
import { adminProductSchema } from "@/schemas/admin-product";

function clean(value: string | undefined | null) {
  return value && value.trim().length ? value.trim() : null;
}

function failure(error: unknown) {
  const code = (error as { code?: string }).code;
  if (code === "P2002") {
    return NextResponse.json(
      { error: "That slug or SKU is already in use." },
      { status: 409 },
    );
  }
  if (code === "P2003" || code === "P2025") {
    return NextResponse.json(
      { error: "The selected category or brand no longer exists." },
      { status: 409 },
    );
  }
  console.error("admin product create failed", error);
  return NextResponse.json({ error: "Could not save this product." }, { status: 500 });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = adminProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please complete all required fields.", issues: parsed.error.flatten() },
      { status: 422 },
    );
  }

  const input = parsed.data;

  try {
    const product = await db.product.create({
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description,
        shortDescription: clean(input.shortDescription),
        categoryId: input.categoryId,
        brandId: input.brandId,
        basePrice: input.basePrice,
        compareAtPrice: input.compareAtPrice ?? null,
        status: input.status,
        isFeatured: input.isFeatured,
        isTrending: input.isTrending,
        isNewArrival: input.isNewArrival,
        tags: input.tags,
        features: input.features,
        specs: input.specs ?? undefined,
        warranty: clean(input.warranty),
        images: {
          create: input.images.map((image, index) => ({
            url: image.url,
            alt: clean(image.alt) ?? input.name,
            sortOrder: index,
          })),
        },
        variants: {
          create: input.variants.map((variant) => ({
            sku: variant.sku.toUpperCase(),
            size: clean(variant.size),
            color: clean(variant.color),
            colorHex: clean(variant.colorHex),
            price: variant.price,
            stock: variant.stock,
            isActive: variant.isActive,
          })),
        },
      },
    });

    revalidatePath("/admin/products");
    revalidatePath("/shop");
    revalidatePath("/");
    revalidatePath(`/product/${product.slug}`);

    return NextResponse.json({ id: product.id, slug: product.slug }, { status: 201 });
  } catch (error) {
    return failure(error);
  }
}

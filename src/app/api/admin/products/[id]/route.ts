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
  console.error("admin product update failed", error);
  return NextResponse.json({ error: "Could not save this product." }, { status: 500 });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await params;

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
    const existing = await db.product.findUnique({
      where: { id },
      include: { variants: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const existingIds = new Set(existing.variants.map((variant) => variant.id));
    const keptIds = input.variants
      .map((variant) => variant.id)
      .filter((variantId): variantId is string => Boolean(variantId) && existingIds.has(variantId!));
    const removedIds = existing.variants
      .filter((variant) => !keptIds.includes(variant.id))
      .map((variant) => variant.id);

    await db.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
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
        },
      });

      await tx.productImage.deleteMany({ where: { productId: id } });
      await tx.productImage.createMany({
        data: input.images.map((image, index) => ({
          productId: id,
          url: image.url,
          alt: clean(image.alt) ?? input.name,
          sortOrder: index,
        })),
      });

      if (removedIds.length) {
        await tx.productVariant.deleteMany({ where: { id: { in: removedIds } } });
      }

      for (const variant of input.variants) {
        const data = {
          sku: variant.sku.toUpperCase(),
          size: clean(variant.size),
          color: clean(variant.color),
          colorHex: clean(variant.colorHex),
          price: variant.price,
          stock: variant.stock,
          isActive: variant.isActive,
        };

        if (variant.id && existingIds.has(variant.id)) {
          await tx.productVariant.update({ where: { id: variant.id }, data });
        } else {
          await tx.productVariant.create({ data: { ...data, productId: id } });
        }
      }
    });

    revalidatePath("/admin/products");
    revalidatePath("/shop");
    revalidatePath("/");
    revalidatePath(`/product/${existing.slug}`);
    revalidatePath(`/product/${input.slug}`);

    return NextResponse.json({ id, slug: input.slug });
  } catch (error) {
    return failure(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await params;

  try {
    const product = await db.product.update({
      where: { id },
      data: { status: "ARCHIVED", deletedAt: new Date() },
      select: { slug: true },
    });

    revalidatePath("/admin/products");
    revalidatePath("/shop");
    revalidatePath(`/product/${product.slug}`);

    return NextResponse.json({ archived: true });
  } catch {
    return NextResponse.json({ error: "Could not archive this product." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const limit = rateLimit(`compare:${ip}`, { limit: 60, windowMs: 60_000 });

  if (!limit.success) {
    return NextResponse.json({ products: [] }, { status: 429 });
  }

  const ids = (new URL(request.url).searchParams.get("ids") ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .slice(0, 4);

  if (!ids.length) {
    return NextResponse.json({ products: [] });
  }

  const rows = await db.product.findMany({
    where: { id: { in: ids }, status: "ACTIVE", deletedAt: null },
    include: {
      category: { select: { name: true } },
      brand: { select: { name: true } },
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      variants: { where: { isActive: true }, select: { price: true, stock: true, color: true, colorHex: true, size: true } },
    },
  });

  const products = ids
    .map((id) => rows.find((row) => row.id === id))
    .filter((row): row is (typeof rows)[number] => Boolean(row))
    .map((product) => {
      const prices = product.variants.map((variant) => variant.price);
      const colors = Array.from(
        new Map(
          product.variants
            .filter((variant) => variant.color)
            .map((variant) => [variant.color!, variant.colorHex]),
        ),
        ([name, hex]) => ({ name, hex }),
      );
      const sizes = Array.from(
        new Set(product.variants.filter((variant) => variant.size).map((variant) => variant.size!)),
      );

      return {
        id: product.id,
        name: product.name,
        slug: product.slug,
        brand: product.brand.name,
        category: product.category.name,
        price: prices.length ? Math.min(...prices) : product.basePrice,
        compareAtPrice: product.compareAtPrice,
        ratingAvg: product.ratingAvg,
        ratingCount: product.ratingCount,
        image: product.images[0]?.url ?? "",
        colors,
        sizes,
        stock: product.variants.reduce((total, variant) => total + variant.stock, 0),
        features: product.features,
        specs:
          product.specs && typeof product.specs === "object" && !Array.isArray(product.specs)
            ? (product.specs as Record<string, string>)
            : {},
        warranty: product.warranty,
        shortDescription: product.shortDescription,
      };
    });

  return NextResponse.json({ products });
}

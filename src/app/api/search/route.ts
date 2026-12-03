import { NextResponse } from "next/server";

import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { getProducts } from "@/server/repositories/catalog";

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const limit = rateLimit(`search:${ip}`, { limit: 60, windowMs: 60_000 });

  if (!limit.success) {
    return NextResponse.json({ products: [] }, { status: 429 });
  }

  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";

  if (query.length < 2) {
    return NextResponse.json({ products: [] });
  }

  const { products } = await getProducts({ q: query, perPage: 6 });

  return NextResponse.json({
    products: products.map((product) => ({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      image: product.image,
      brand: product.brand,
      category: product.category,
    })),
  });
}

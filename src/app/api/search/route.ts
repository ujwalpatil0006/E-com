import { NextResponse } from "next/server";

import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { getProducts } from "@/server/repositories/catalog";

type RankInput = {
  name: string;
  brand: string;
  category: string;
  colors: { name: string }[];
};

function relevanceScore(product: RankInput, terms: string[]) {
  const name = product.name.toLowerCase();
  const brand = product.brand.toLowerCase();
  const category = product.category.toLowerCase();
  let score = 0;

  for (const term of terms) {
    if (name.startsWith(term)) score += 6;
    else if (name.includes(term)) score += 4;
    if (brand.includes(term)) score += 2;
    if (category.includes(term)) score += 2;
    if (product.colors.some((color) => color.name.toLowerCase().includes(term))) score += 3;
  }

  return score;
}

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

  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const { products } = await getProducts({ q: query, perPage: 24 });

  const ranked = products
    .map((product) => ({ product, score: relevanceScore(product, terms) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  return NextResponse.json({
    products: ranked.map(({ product }) => ({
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

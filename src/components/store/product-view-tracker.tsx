"use client";

import { useEffect } from "react";

import { useRecentStore } from "@/stores/recent-store";

export function ProductViewTracker({
  product,
}: {
  product: { id: string; slug: string; name: string; brand: string; image: string; price: number };
}) {
  const track = useRecentStore((state) => state.track);

  useEffect(() => {
    track({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      image: product.image,
      price: product.price,
    });
  }, [product, track]);

  return null;
}

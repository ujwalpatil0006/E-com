"use client";

import { useState } from "react";

import { ProductGallery } from "@/components/store/product-gallery";
import { ProductPurchase } from "@/components/store/product-purchase";

type GalleryImage = { id: string; url: string; alt: string | null; color: string | null };

type Variant = {
  id: string;
  size: string | null;
  color: string | null;
  colorHex: string | null;
  price: number;
  stock: number;
  sku: string;
};

/**
 * Holds the selected colour so the gallery and the purchase panel stay in sync:
 * picking a swatch swaps the photography for that colourway.
 */
export function ProductDetail({
  images,
  product,
  variants,
  badge,
  flashSale,
  children,
}: {
  images: GalleryImage[];
  product: {
    id: string;
    slug: string;
    name: string;
    brand: string;
    basePrice: number;
    compareAtPrice: number | null;
    image: string;
  };
  variants: Variant[];
  badge?: string;
  flashSale: { discountPercent: number; endsAt: Date; title: string } | null;
  children?: React.ReactNode;
}) {
  const heroColor = images.find((image) => image.color)?.color ?? null;
  const firstInStock = variants.find((variant) => variant.stock > 0) ?? variants[0] ?? null;
  const [selectedColor, setSelectedColor] = useState<string | null>(
    heroColor ?? firstInStock?.color ?? null,
  );

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16 xl:gap-24">
      <div>
        <ProductGallery
          key={selectedColor ?? "all"}
          images={images}
          name={product.name}
          badge={badge}
          selectedColor={selectedColor}
        />
      </div>

      <div>
        {children}
        <ProductPurchase
          key={selectedColor ?? "all"}
          product={product}
          images={images}
          variants={variants}
          selectedColor={selectedColor}
          onColorChange={setSelectedColor}
          flashSale={flashSale}
        />
      </div>
    </div>
  );
}

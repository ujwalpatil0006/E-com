import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";

import { brands, categories, products } from "./catalog";

/**
 * Applies the catalogue in `catalog.ts` to an existing database.
 *
 * Unlike `db:seed` this never truncates: products, images and variants are
 * upserted, orders, carts and customers are left untouched. Existing variant
 * stock is preserved so live inventory is not overwritten.
 */

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required to sync the catalogue");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg(connectionString),
});

async function main() {
  for (const [index, category] of categories.entries()) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description,
        image: category.image,
        sortOrder: index,
        isFeatured: category.featured,
      },
      create: {
        name: category.name,
        slug: category.slug,
        description: category.description,
        image: category.image,
        sortOrder: index,
        isFeatured: category.featured,
      },
    });
  }

  for (const brand of brands) {
    await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: { name: brand.name, description: brand.description },
      create: brand,
    });
  }

  let created = 0;

  for (const item of products) {
    const category = await prisma.category.findUnique({ where: { slug: item.category } });
    const brand = await prisma.brand.findUnique({ where: { slug: item.brand } });
    if (!category || !brand) throw new Error(`Missing taxonomy for ${item.slug}`);

    const existing = await prisma.product.findUnique({ where: { slug: item.slug } });
    if (!existing) created += 1;

    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        description: item.description,
        shortDescription: item.short,
        categoryId: category.id,
        brandId: brand.id,
        basePrice: item.price,
        compareAtPrice: item.compareAt,
        isFeatured: item.featured ?? false,
        isTrending: item.trending ?? false,
        isNewArrival: item.newArrival ?? false,
        ratingAvg: item.rating,
        ratingCount: item.ratingCount,
        soldCount: item.sold,
        tags: item.tags,
        features: item.features,
        specs: item.specs,
        warranty: item.warranty,
      },
      create: {
        name: item.name,
        slug: item.slug,
        description: item.description,
        shortDescription: item.short,
        categoryId: category.id,
        brandId: brand.id,
        basePrice: item.price,
        compareAtPrice: item.compareAt,
        isFeatured: item.featured ?? false,
        isTrending: item.trending ?? false,
        isNewArrival: item.newArrival ?? false,
        ratingAvg: item.rating,
        ratingCount: item.ratingCount,
        soldCount: item.sold,
        tags: item.tags,
        features: item.features,
        specs: item.specs,
        warranty: item.warranty,
      },
    });

    // Images are derived data, so they are rebuilt from the catalogue.
    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    await prisma.productImage.createMany({
      data: item.images.map((image, index) => {
        const entry = typeof image === "string" ? { url: image } : image;
        return {
          productId: product.id,
          url: entry.url,
          alt: `${item.name} image ${index + 1}`,
          color: entry.color ?? (index === 0 ? (item.colors[0]?.name ?? null) : null),
          sortOrder: index,
        };
      }),
    });

    // Variants are keyed by SKU so existing cart and order references survive.
    for (const color of item.colors) {
      const sizes = item.sizes ?? ["One Size"];
      for (const [sizeIndex, size] of sizes.entries()) {
        const sku = `${item.slug}-${color.name.toLowerCase().replace(/\s+/g, "-")}-${size.toLowerCase()}`;
        await prisma.productVariant.upsert({
          where: { sku },
          update: {
            size: item.sizes ? size : null,
            color: color.name,
            colorHex: color.hex,
            price: item.price + sizeIndex * 1000,
          },
          create: {
            productId: product.id,
            sku,
            size: item.sizes ? size : null,
            color: color.name,
            colorHex: color.hex,
            price: item.price + sizeIndex * 1000,
            stock: 6 + sizeIndex * 9,
          },
        });
      }
    }
  }

  console.log(`Catalogue synced: ${products.length} products (${created} new).`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

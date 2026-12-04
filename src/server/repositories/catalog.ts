import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

const productCardInclude = {
  category: { select: { name: true, slug: true } },
  brand: { select: { name: true, slug: true } },
  images: { orderBy: { sortOrder: "asc" }, take: 8 },
  variants: {
    where: { isActive: true },
    select: { id: true, size: true, color: true, colorHex: true, price: true, stock: true },
  },
} satisfies Prisma.ProductInclude;

type ProductWithCardData = Prisma.ProductGetPayload<{ include: typeof productCardInclude }>;

export type ProductCard = {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  ratingAvg: number;
  ratingCount: number;
  soldCount: number;
  image: string;
  hoverImage: string;
  brand: string;
  brandSlug: string;
  category: string;
  categorySlug: string;
  isNewArrival: boolean;
  isTrending: boolean;
  isFeatured: boolean;
  colors: { name: string; hex: string | null }[];
  sizes: string[];
  inStock: boolean;
  stock: number;
  defaultVariant: { id: string; label: string; stock: number; price: number } | null;
};

export function toProductCard(product: ProductWithCardData): ProductCard {
  const prices = product.variants.map((variant) => variant.price);
  const price = prices.length ? Math.min(...prices) : product.basePrice;
  const colors = new Map<string, string | null>();
  const sizes = new Set<string>();
  let stock = 0;

  for (const variant of product.variants) {
    stock += variant.stock;
    if (variant.color) colors.set(variant.color, variant.colorHex);
    if (variant.size) sizes.add(variant.size);
  }

  const defaultVariant =
    product.variants.find((variant) => variant.stock > 0) ?? product.variants[0] ?? null;

  // Cards preview the colourway of the default variant and a shared editorial
  // frame, never a different colour of the same piece.
  const heroColor = defaultVariant?.color ?? null;
  const heroImage =
    product.images.find((image) => image.color === heroColor) ?? product.images[0] ?? null;
  const hoverImage =
    product.images.find(
      (image) =>
        image.id !== heroImage?.id && (image.color === null || image.color === heroColor),
    ) ?? heroImage;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price,
    compareAtPrice: product.compareAtPrice,
    ratingAvg: product.ratingAvg,
    ratingCount: product.ratingCount,
    soldCount: product.soldCount,
    image: heroImage?.url ?? "/placeholder.svg",
    hoverImage: hoverImage?.url ?? "/placeholder.svg",
    brand: product.brand.name,
    brandSlug: product.brand.slug,
    category: product.category.name,
    categorySlug: product.category.slug,
    isNewArrival: product.isNewArrival,
    isTrending: product.isTrending,
    isFeatured: product.isFeatured,
    colors: Array.from(colors, ([name, hex]) => ({ name, hex })),
    sizes: Array.from(sizes),
    inStock: stock > 0,
    stock,
    defaultVariant: defaultVariant
      ? {
          id: defaultVariant.id,
          label: [defaultVariant.color, defaultVariant.size].filter(Boolean).join(" / ") || "Default",
          stock: defaultVariant.stock,
          price: defaultVariant.price,
        }
      : null,
  };
}

export async function getCategories() {
  return db.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: { select: { products: { where: { status: "ACTIVE", deletedAt: null } } } },
    },
  });
}

export async function getBrands() {
  return db.brand.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { products: { where: { status: "ACTIVE", deletedAt: null } } } },
    },
  });
}

export async function getFeaturedProducts(limit = 8) {
  const products = await db.product.findMany({
    where: { status: "ACTIVE", deletedAt: null, isFeatured: true },
    include: productCardInclude,
    orderBy: { soldCount: "desc" },
    take: limit,
  });

  return products.map(toProductCard);
}

export async function getTrendingProducts(limit = 8) {
  const products = await db.product.findMany({
    where: { status: "ACTIVE", deletedAt: null, isTrending: true },
    include: productCardInclude,
    orderBy: { soldCount: "desc" },
    take: limit,
  });

  return products.map(toProductCard);
}

export async function getNewArrivals(limit = 8) {
  const products = await db.product.findMany({
    where: { status: "ACTIVE", deletedAt: null, isNewArrival: true },
    include: productCardInclude,
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return products.map(toProductCard);
}

export type CatalogFilters = {
  q?: string;
  categories?: string[];
  brands?: string[];
  sizes?: string[];
  colors?: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStock?: boolean;
  sort?: "newest" | "price-asc" | "price-desc" | "popular" | "rating";
  page?: number;
  perPage?: number;
};

export async function getProducts(filters: CatalogFilters = {}) {
  const page = Math.max(1, filters.page ?? 1);
  const perPage = Math.min(48, Math.max(1, filters.perPage ?? 12));

  const terms = (filters.q ?? "")
    .split(/\s+/)
    .map((term) => term.trim())
    .filter(Boolean);

  const where: Prisma.ProductWhereInput = {
    status: "ACTIVE",
    deletedAt: null,
    ...(terms.length
      ? {
          AND: terms.map((term) => ({
            OR: [
              { name: { contains: term, mode: "insensitive" } },
              { description: { contains: term, mode: "insensitive" } },
              { tags: { hasSome: [term.toLowerCase()] } },
              { brand: { name: { contains: term, mode: "insensitive" } } },
              { category: { name: { contains: term, mode: "insensitive" } } },
              { variants: { some: { color: { contains: term, mode: "insensitive" } } } },
            ],
          })),
        }
      : {}),
    ...(filters.categories?.length
      ? { category: { slug: { in: filters.categories } } }
      : {}),
    ...(filters.brands?.length ? { brand: { slug: { in: filters.brands } } } : {}),
    ...(filters.minPrice || filters.maxPrice
      ? {
          basePrice: {
            ...(filters.minPrice ? { gte: filters.minPrice * 100 } : {}),
            ...(filters.maxPrice ? { lte: filters.maxPrice * 100 } : {}),
          },
        }
      : {}),
    ...(filters.minRating ? { ratingAvg: { gte: filters.minRating } } : {}),
    ...(filters.sizes?.length || filters.colors?.length
      ? {
          variants: {
            some: {
              isActive: true,
              ...(filters.sizes?.length ? { size: { in: filters.sizes } } : {}),
              ...(filters.colors?.length ? { color: { in: filters.colors } } : {}),
              ...(filters.inStock ? { stock: { gt: 0 } } : {}),
            },
          },
        }
      : filters.inStock
        ? { variants: { some: { isActive: true, stock: { gt: 0 } } } }
        : {}),
  };

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    filters.sort === "price-asc"
      ? { basePrice: "asc" }
      : filters.sort === "price-desc"
        ? { basePrice: "desc" }
        : filters.sort === "rating"
          ? { ratingAvg: "desc" }
          : filters.sort === "popular"
            ? { soldCount: "desc" }
            : { createdAt: "desc" };

  const [products, total] = await Promise.all([
    db.product.findMany({
      where,
      include: productCardInclude,
      orderBy,
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    db.product.count({ where }),
  ]);

  return {
    products: products.map(toProductCard),
    total,
    page,
    perPage,
    pageCount: Math.ceil(total / perPage),
  };
}

export async function getProductBySlug(slug: string) {
  return db.product.findFirst({
    where: { slug, status: "ACTIVE", deletedAt: null },
    include: {
      category: true,
      brand: true,
      images: { orderBy: { sortOrder: "asc" } },
      variants: {
        where: { isActive: true },
        orderBy: [{ color: "asc" }, { size: "asc" }],
      },
      reviews: {
        orderBy: { createdAt: "desc" },
        take: 8,
        include: {
          user: { select: { name: true, image: true } },
          images: true,
        },
      },
      bundles: {
        where: { isActive: true },
        include: {
          bundledProduct: {
            include: {
              images: { orderBy: { sortOrder: "asc" }, take: 1 },
              variants: { where: { isActive: true }, select: { price: true, stock: true } },
            },
          },
        },
      },
      flashSaleItems: {
        where: { flashSale: { isActive: true, endsAt: { gt: new Date() } } },
        include: { flashSale: true },
        take: 1,
      },
    },
  });
}

export async function getRelatedProducts(productId: string, categoryId: string, limit = 4) {
  const products = await db.product.findMany({
    where: {
      status: "ACTIVE",
      deletedAt: null,
      categoryId,
      id: { not: productId },
    },
    include: productCardInclude,
    orderBy: { soldCount: "desc" },
    take: limit,
  });

  return products.map(toProductCard);
}

export async function getProductsBySlugs(slugs: string[]) {
  if (!slugs.length) return [];

  const products = await db.product.findMany({
    where: { slug: { in: slugs }, status: "ACTIVE", deletedAt: null },
    include: productCardInclude,
  });

  const bySlug = new Map(products.map((product) => [product.slug, toProductCard(product)]));
  return slugs.flatMap((slug) => bySlug.get(slug) ?? []);
}

export async function getProductsByIds(ids: string[]) {
  if (!ids.length) return [];

  const products = await db.product.findMany({
    where: { id: { in: ids }, status: "ACTIVE", deletedAt: null },
    include: productCardInclude,
  });

  return products.map(toProductCard);
}

export async function getProductVariants(ids: string[]) {
  if (!ids.length) return [];

  return db.productVariant.findMany({
    where: { id: { in: ids }, isActive: true },
    include: {
      product: {
        include: {
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          brand: true,
        },
      },
    },
  });
}

export async function getActiveFlashSale() {
  return db.flashSale.findFirst({
    where: { isActive: true, endsAt: { gt: new Date() } },
    include: {
      items: {
        include: {
          product: { include: productCardInclude },
        },
        orderBy: { sold: "desc" },
      },
    },
  });
}

export async function getBundles(limit = 4) {
  return db.productBundle.findMany({
    where: { isActive: true },
    include: {
      product: { include: productCardInclude },
      bundledProduct: { include: productCardInclude },
    },
    take: limit,
  });
}

export async function getRecentlyViewed(userId: string, limit = 8) {
  const rows = await db.recentlyViewed.findMany({
    where: { userId },
    orderBy: { viewedAt: "desc" },
    take: limit,
    include: { product: { include: productCardInclude } },
  });

  return rows
    .filter((row) => row.product.status === "ACTIVE" && !row.product.deletedAt)
    .map((row) => toProductCard(row.product));
}

export async function getCatalogFacets() {
  const [brands, categories, priceRange, variants] = await Promise.all([
    getBrands(),
    getCategories(),
    db.product.aggregate({
      where: { status: "ACTIVE", deletedAt: null },
      _min: { basePrice: true },
      _max: { basePrice: true },
    }),
    db.productVariant.findMany({
      where: { isActive: true, product: { status: "ACTIVE", deletedAt: null } },
      select: { size: true, color: true, colorHex: true },
    }),
  ]);

  const sizes = new Set<string>();
  const colors = new Map<string, string | null>();

  for (const variant of variants) {
    if (variant.size) sizes.add(variant.size);
    if (variant.color) colors.set(variant.color, variant.colorHex);
  }

  return {
    brands,
    categories,
    sizes: Array.from(sizes).sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true }),
    ),
    colors: Array.from(colors, ([name, hex]) => ({ name, hex })),
    priceRange: {
      min: priceRange._min.basePrice ?? 0,
      max: priceRange._max.basePrice ?? 0,
    },
  };
}

export type StorefrontReview = {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  createdAt: Date;
  author: string;
  images: string[];
  product: { name: string; slug: string; image: string };
};

/** Real, published client notes — never invented testimonials. */
export async function getStorefrontReviews(limit = 3): Promise<StorefrontReview[]> {
  const reviews = await db.review.findMany({
    where: {
      rating: { gte: 4 },
      product: { status: "ACTIVE", deletedAt: null },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      user: { select: { name: true } },
      images: { take: 2 },
      product: {
        select: {
          name: true,
          slug: true,
          images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true } },
        },
      },
    },
  });

  return reviews.map((review) => ({
    id: review.id,
    rating: review.rating,
    title: review.title,
    comment: review.comment,
    createdAt: review.createdAt,
    author: review.user.name?.split(" ")[0] ?? "A client",
    images: review.images.map((image) => image.url),
    product: {
      name: review.product.name,
      slug: review.product.slug,
      image: review.product.images[0]?.url ?? "/placeholder.svg",
    },
  }));
}

export async function getDiscountedProducts(limit = 8) {
  const products = await db.product.findMany({
    where: {
      status: "ACTIVE",
      deletedAt: null,
      compareAtPrice: { not: null },
    },
    include: productCardInclude,
    orderBy: { soldCount: "desc" },
    take: limit,
  });

  return products
    .filter((product) => (product.compareAtPrice ?? 0) > product.basePrice)
    .map(toProductCard);
}

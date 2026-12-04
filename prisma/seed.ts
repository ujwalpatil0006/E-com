import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

import { PrismaClient } from "../src/generated/prisma/client";

import { brands, categories, products } from "./catalog";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required to seed the database");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg(connectionString),
});

async function main() {
  const existing = await prisma.product.count();
  if (existing > 0) {
    console.log(`Database already seeded (${existing} products). Skipping seed.`);
    return;
  }

  console.log("Resetting VELORA data…");

  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE
      "users", "accounts", "sessions", "verification_tokens",
      "categories", "brands", "products", "product_images", "product_variants", "inventory_logs",
      "carts", "cart_items", "wishlist_items", "recently_viewed",
      "addresses", "orders", "order_items", "order_events", "payments",
      "coupons", "coupon_redemptions", "loyalty_transactions",
      "flash_sales", "flash_sale_items", "product_bundles",
      "reviews", "review_images", "notifications", "return_requests"
    RESTART IDENTITY CASCADE;
  `);

  const passwordHash = await bcrypt.hash("Velora@123", 10);

  await prisma.user.create({
    data: {
      name: "Aarav Mehta",
      email: "admin@velora.shop",
      passwordHash,
      role: "ADMIN",
      emailVerified: new Date(),
      loyaltyPoints: 0,
      loyaltyTier: "PLATINUM",
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: "Ishita Rao",
      email: "customer@velora.shop",
      passwordHash,
      role: "CUSTOMER",
      emailVerified: new Date(),
      phone: "+91 98765 43210",
      loyaltyPoints: 1840,
      loyaltyTier: "GOLD",
      addresses: {
        create: [
          {
            label: "Home",
            fullName: "Ishita Rao",
            phone: "+91 98765 43210",
            line1: "14, Palm Grove Residency",
            line2: "Linking Road, Bandra West",
            city: "Mumbai",
            state: "Maharashtra",
            postalCode: "400050",
            isDefault: true,
          },
          {
            label: "Studio",
            fullName: "Ishita Rao",
            phone: "+91 98765 43210",
            line1: "WeWork, 12th Floor",
            line2: "BKC",
            city: "Mumbai",
            state: "Maharashtra",
            postalCode: "400051",
          },
        ],
      },
    },
    include: { addresses: true },
  });

  const reviewers = [];
  for (const [index, name] of ["Kabir Shah", "Meera Nair", "Rohan Das"].entries()) {
    reviewers.push(
      await prisma.user.create({
        data: {
          name,
          email: `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
          passwordHash,
          emailVerified: new Date(),
          loyaltyPoints: 120 + index * 80,
        },
      }),
    );
  }

  const categoryRecords = new Map<string, string>();
  for (const [index, category] of categories.entries()) {
    const record = await prisma.category.create({
      data: {
        name: category.name,
        slug: category.slug,
        description: category.description,
        image: category.image,
        sortOrder: index,
        isFeatured: category.featured,
      },
    });
    categoryRecords.set(category.slug, record.id);
  }

  const brandRecords = new Map<string, string>();
  for (const brand of brands) {
    const record = await prisma.brand.create({ data: brand });
    brandRecords.set(brand.slug, record.id);
  }

  const productRecords: {
    id: string;
    slug: string;
    name: string;
    variants: { id: string; price: number; size: string | null; color: string | null }[];
  }[] = [];

  for (const item of products) {
    const created = await prisma.product.create({
      data: {
        name: item.name,
        slug: item.slug,
        description: item.description,
        shortDescription: item.short,
        categoryId: categoryRecords.get(item.category)!,
        brandId: brandRecords.get(item.brand)!,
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
        images: {
          create: item.images.map((image, index) => {
            const entry = typeof image === "string" ? { url: image } : image;
            return {
              url: entry.url,
              alt: `${item.name} image ${index + 1}`,
              // The hero shot belongs to the first colour; untagged images are shared.
              color: entry.color ?? (index === 0 ? (item.colors[0]?.name ?? null) : null),
              sortOrder: index,
            };
          }),
        },
        variants: {
          create: item.colors.flatMap((color, colorIndex) => {
            const sizes = item.sizes ?? ["One Size"];
            return sizes.map((size, sizeIndex) => ({
              sku: `${item.slug}-${color.name.toLowerCase().replace(/\s+/g, "-")}-${size.toLowerCase()}`,
              size: item.sizes ? size : null,
              color: color.name,
              colorHex: color.hex,
              price: item.price + sizeIndex * 1000,
              stock: 6 + ((colorIndex + sizeIndex) % 5) * 9,
            }));
          }),
        },
      },
      include: { variants: true },
    });

    productRecords.push({
      id: created.id,
      slug: created.slug,
      name: created.name,
      variants: created.variants.map((variant) => ({
        id: variant.id,
        price: variant.price,
        size: variant.size,
        color: variant.color,
      })),
    });

    const reviewCount = Math.min(3, 1 + (item.sold % 3));
    for (let i = 0; i < reviewCount; i += 1) {
      const reviewer = reviewers[i % reviewers.length];
      await prisma.review.create({
        data: {
          productId: created.id,
          userId: reviewer.id,
          rating: i === 0 ? 5 : i === 1 ? 4 : 5,
          title: i === 0 ? "Genuinely premium" : i === 1 ? "Lives up to the photos" : "Would buy again",
          comment:
            i === 0
              ? "The quality is immediately noticeable. Packaging, finish and fit all feel considered. Worth the price."
              : i === 1
                ? "Fits true to size and the colour is accurate. Shipping was quick and the unboxing felt special."
                : "Bought this after comparing a few options and I am impressed. The details make it feel expensive.",
          isVerified: i !== 2,
        },
      });
    }
  }

  const coupons = await Promise.all([
    prisma.coupon.create({
      data: {
        code: "VELORA10",
        description: "10% off your order",
        type: "PERCENTAGE",
        value: 10,
        minOrderValue: 199900,
        maxDiscount: 150000,
        usageLimit: 500,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 60),
      },
    }),
    prisma.coupon.create({
      data: {
        code: "WELCOME200",
        description: "₹200 off orders above ₹1,999",
        type: "FIXED",
        value: 20000,
        minOrderValue: 199900,
        usageLimit: 1000,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 90),
      },
    }),
    prisma.coupon.create({
      data: {
        code: "FREESHIP",
        description: "Free express shipping",
        type: "FIXED",
        value: 9900,
        minOrderValue: 99900,
        usageLimit: 2000,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
      },
    }),
  ]);

  const flashSale = await prisma.flashSale.create({
    data: {
      title: "Midnight Drop",
      slug: "midnight-drop",
      description: "48 hours only. Extra 20% off selected icons.",
      discountPercent: 20,
      startsAt: new Date(Date.now() - 1000 * 60 * 60 * 6),
      endsAt: new Date(Date.now() + 1000 * 60 * 60 * 42),
      items: {
        create: productRecords.slice(0, 8).map((product, index) => ({
          productId: product.id,
          salePrice: Math.round(product.variants[0].price * 0.8),
          stockLimit: 40,
          sold: 12 + index * 3,
        })),
      },
    },
  });

  const bundlePairs = [
    [0, 3],
    [4, 10],
    [6, 18],
    [12, 13],
  ];
  for (const [sourceIndex, targetIndex] of bundlePairs) {
    const source = products[sourceIndex];
    const target = products[targetIndex];
    await prisma.productBundle.create({
      data: {
        name: `${source.name} + ${target.name}`,
        slug: `${source.slug}-bundle-${target.slug}`.slice(0, 120),
        description: "Complete the look and save when you buy the set.",
        productId: productRecords[sourceIndex].id,
        bundledProductId: productRecords[targetIndex].id,
        discountPercent: 12,
      },
    });
  }

  await prisma.wishlistItem.createMany({
    data: [
      { userId: customer.id, productId: productRecords[0].id, priceAtAdd: products[0].price },
      { userId: customer.id, productId: productRecords[6].id, priceAtAdd: products[6].price },
      { userId: customer.id, productId: productRecords[17].id, priceAtAdd: products[17].price },
    ],
  });

  await prisma.recentlyViewed.createMany({
    data: productRecords.slice(0, 5).map((product) => ({
      userId: customer.id,
      productId: product.id,
    })),
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: customer.id,
        type: "ORDER",
        title: "Your order is on the way",
        message: "Order VEL-1042 has been shipped and will arrive in 2 days.",
        href: "/account/orders",
      },
      {
        userId: customer.id,
        type: "PRICE_DROP",
        title: "A wishlist item just dropped",
        message: "Lumen Pulse ANC Headphones is now 24% off.",
        href: "/wishlist",
      },
      {
        userId: customer.id,
        type: "LOYALTY",
        title: "You are 160 points from Platinum",
        message: "Earn 160 more points to unlock free express shipping for a year.",
        href: "/account/rewards",
      },
    ],
  });

  const statuses = [
    "DELIVERED",
    "DELIVERED",
    "DELIVERED",
    "SHIPPED",
    "PROCESSING",
    "CONFIRMED",
    "DELIVERED",
    "CANCELLED",
    "DELIVERED",
    "OUT_FOR_DELIVERY",
    "PROCESSING",
    "DELIVERED",
  ] as const;

  const now = Date.now();
  for (let i = 0; i < 12; i += 1) {
    const product = productRecords[(i * 3) % productRecords.length];
    const variant = product.variants[i % product.variants.length];
    const quantity = 1 + (i % 2);
    const subtotal = variant.price * quantity;
    const discount = i % 4 === 0 ? Math.round(subtotal * 0.1) : 0;
    const shipping = subtotal > 99900 ? 0 : 9900;
    const tax = Math.round((subtotal - discount) * 0.05);
    const total = subtotal - discount + shipping + tax;
    const status = statuses[i];
    const paymentStatus = status === "CANCELLED" ? "REFUNDED" : "PAID";
    const placedAt = new Date(now - i * 1000 * 60 * 60 * 24 * 2 - 1000 * 60 * 60 * 3);
    const buyer = i % 3 === 0 ? customer : reviewers[i % reviewers.length];
    const address = i % 3 === 0 ? customer.addresses[0] : undefined;

    const order = await prisma.order.create({
      data: {
        orderNumber: `VEL-${1040 + i}`,
        userId: buyer.id,
        addressId: address?.id,
        status,
        paymentStatus,
        paymentMethod: i % 5 === 0 ? "COD" : "RAZORPAY",
        subtotal,
        discount,
        shipping,
        tax,
        total,
        couponId: discount > 0 ? coupons[0].id : undefined,
        placedAt,
        createdAt: placedAt,
        items: {
          create: [
            {
              productId: product.id,
              variantId: variant.id,
              productName: product.name,
              variantLabel: [variant.color, variant.size].filter(Boolean).join(" / "),
              unitPrice: variant.price,
              quantity,
              total: subtotal,
            },
          ],
        },
        events: {
          create: [
            { status: "CONFIRMED", note: "Payment confirmed", createdAt: placedAt },
            ...(status !== "CONFIRMED"
              ? [{ status: "PROCESSING" as const, note: "Packed at VELORA studio", createdAt: new Date(placedAt.getTime() + 1000 * 60 * 60 * 8) }]
              : []),
            ...(status === "SHIPPED" || status === "OUT_FOR_DELIVERY" || status === "DELIVERED"
              ? [{ status: "SHIPPED" as const, note: "Handed to courier", createdAt: new Date(placedAt.getTime() + 1000 * 60 * 60 * 24) }]
              : []),
            ...(status === "OUT_FOR_DELIVERY" || status === "DELIVERED"
              ? [{ status: "OUT_FOR_DELIVERY" as const, note: "Out for delivery", createdAt: new Date(placedAt.getTime() + 1000 * 60 * 60 * 40) }]
              : []),
            ...(status === "DELIVERED"
              ? [{ status: "DELIVERED" as const, note: "Delivered", createdAt: new Date(placedAt.getTime() + 1000 * 60 * 60 * 48) }]
              : []),
          ],
        },
        payments:
          i % 5 === 0
            ? {
                create: {
                  provider: "COD",
                  amount: total,
                  status: "PENDING",
                  method: "Cash on delivery",
                },
              }
            : {
                create: {
                  provider: "MOCK",
                  providerOrderId: `mock_order_${1040 + i}`,
                  providerPaymentId: `mock_payment_${1040 + i}`,
                  amount: total,
                  status: paymentStatus === "REFUNDED" ? "REFUNDED" : "PAID",
                  method: "UPI",
                },
              },
      },
    });

    if (status === "DELIVERED") {
      await prisma.loyaltyTransaction.create({
        data: {
          userId: buyer.id,
          orderId: order.id,
          points: Math.floor(total / 10000),
          type: "EARNED",
          description: `Points earned on ${order.orderNumber}`,
        },
      });
    }
  }

  const deliveredOrder = await prisma.order.findFirst({
    where: { userId: customer.id, status: "DELIVERED" },
  });
  if (deliveredOrder) {
    await prisma.returnRequest.create({
      data: {
        orderId: deliveredOrder.id,
        userId: customer.id,
        reason: "Size did not fit",
        description: "Requesting a return for a smaller size.",
        status: "REQUESTED",
      },
    });
  }

  console.log(
    `Seeded ${productRecords.length} products, ${categories.length} categories, ${brands.length} brands, 12 orders.`,
  );
  console.log("Admin:    admin@velora.shop / Velora@123");
  console.log("Customer: customer@velora.shop / Velora@123");
  console.log(`Flash sale: ${flashSale.title}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

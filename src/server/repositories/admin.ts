import type { OrderStatus, Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

function startOfDay(date = new Date()) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

export async function getAdminStats() {
  const now = new Date();
  const today = startOfDay(now);
  const week = new Date(today);
  week.setDate(week.getDate() - 7);
  const month = new Date(today);
  month.setDate(month.getDate() - 30);

  const [
    revenue,
    ordersToday,
    ordersWeek,
    ordersMonth,
    customers,
    activeProducts,
    lowStock,
    pendingFulfilment,
    openReturns,
  ] = await Promise.all([
    db.order.aggregate({
      where: {
        paymentStatus: "PAID",
        status: { notIn: ["CANCELLED", "RETURNED"] },
      },
      _sum: { total: true },
    }),
    db.order.count({ where: { createdAt: { gte: today } } }),
    db.order.count({ where: { createdAt: { gte: week } } }),
    db.order.count({ where: { createdAt: { gte: month } } }),
    db.user.count({ where: { role: "CUSTOMER" } }),
    db.product.count({ where: { status: "ACTIVE", deletedAt: null } }),
    db.productVariant.count({
      where: { stock: { lte: 5 }, isActive: true, product: { status: "ACTIVE" } },
    }),
    db.order.count({ where: { status: { in: ["CONFIRMED", "PROCESSING"] } } }),
    db.returnRequest.count({ where: { status: { in: ["REQUESTED", "APPROVED"] } } }),
  ]);

  return {
    revenue: revenue._sum.total ?? 0,
    ordersToday,
    ordersWeek,
    ordersMonth,
    customers,
    activeProducts,
    lowStock,
    pendingFulfilment,
    openReturns,
  };
}

export async function getRevenueSeries(days = 14) {
  const from = startOfDay();
  from.setDate(from.getDate() - (days - 1));

  const orders = await db.order.findMany({
    where: {
      createdAt: { gte: from },
      status: { notIn: ["CANCELLED", "RETURNED"] },
    },
    select: { createdAt: true, total: true },
    orderBy: { createdAt: "asc" },
  });

  const buckets = new Map<string, { revenue: number; orders: number }>();
  for (let i = 0; i < days; i += 1) {
    const date = new Date(from);
    date.setDate(from.getDate() + i);
    buckets.set(date.toISOString().slice(0, 10), { revenue: 0, orders: 0 });
  }

  for (const order of orders) {
    const key = order.createdAt.toISOString().slice(0, 10);
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.revenue += order.total;
      bucket.orders += 1;
    }
  }

  return [...buckets.entries()].map(([date, value]) => ({ date, ...value }));
}

export async function getTopProducts(limit = 5) {
  const grouped = await db.orderItem.groupBy({
    by: ["productId"],
    _sum: { quantity: true, total: true },
    orderBy: { _sum: { total: "desc" } },
    take: limit,
  });

  const products = await db.product.findMany({
    where: { id: { in: grouped.map((entry) => entry.productId) } },
    select: { id: true, name: true, slug: true, images: { take: 1, select: { url: true } } },
  });

  return grouped.map((entry) => {
    const product = products.find((item) => item.id === entry.productId);
    return {
      productId: entry.productId,
      name: product?.name ?? "Unknown product",
      slug: product?.slug ?? "",
      image: product?.images[0]?.url ?? null,
      units: entry._sum.quantity ?? 0,
      revenue: entry._sum.total ?? 0,
    };
  });
}

export async function getRecentAdminOrders(limit = 6) {
  return db.order.findMany({
    include: {
      user: { select: { name: true, email: true } },
      items: { select: { id: true, productName: true, image: true, quantity: true } },
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getLowStockVariants(limit = 6) {
  return db.productVariant.findMany({
    where: { stock: { lte: 5 }, isActive: true, product: { status: "ACTIVE" } },
    include: {
      product: { select: { id: true, name: true, slug: true, images: { take: 1 } } },
    },
    orderBy: { stock: "asc" },
    take: limit,
  });
}

export async function getAdminOrders({
  status,
  q,
  page = 1,
  perPage = 20,
}: {
  status?: string;
  q?: string;
  page?: number;
  perPage?: number;
}) {
  const where: Prisma.OrderWhereInput = {
    ...(status && status !== "all" ? { status: status as OrderStatus } : {}),
    ...(q
      ? {
          OR: [
            { orderNumber: { contains: q, mode: "insensitive" } },
            { user: { email: { contains: q, mode: "insensitive" } } },
            { user: { name: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const [orders, total] = await Promise.all([
    db.order.findMany({
      where,
      include: {
        user: { select: { name: true, email: true } },
        items: { select: { id: true, productName: true, image: true, quantity: true } },
        payments: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    db.order.count({ where }),
  ]);

  return { orders, total, pageCount: Math.max(1, Math.ceil(total / perPage)) };
}

export async function getAdminOrder(orderNumber: string) {
  return db.order.findUnique({
    where: { orderNumber },
    include: {
      user: { select: { id: true, name: true, email: true, phone: true, loyaltyTier: true } },
      address: true,
      items: {
        include: {
          product: { select: { slug: true, brand: { select: { name: true } } } },
          variant: { select: { sku: true, size: true, color: true } },
        },
      },
      events: { orderBy: { createdAt: "asc" } },
      payments: { orderBy: { createdAt: "desc" } },
      returns: { orderBy: { createdAt: "desc" } },
      coupon: { select: { code: true, type: true, value: true } },
    },
  });
}

export async function getAdminProducts({
  q,
  status,
  page = 1,
  perPage = 15,
}: {
  q?: string;
  status?: string;
  page?: number;
  perPage?: number;
}) {
  const where: Prisma.ProductWhereInput = {
    deletedAt: null,
    ...(status && status !== "all" ? { status: status as ProductStatusLike } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { slug: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [products, total] = await Promise.all([
    db.product.findMany({
      where,
      include: {
        category: { select: { name: true } },
        brand: { select: { name: true } },
        images: { take: 1, orderBy: { sortOrder: "asc" } },
        variants: { select: { stock: true, price: true } },
        _count: { select: { variants: true, orderItems: true, reviews: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    db.product.count({ where }),
  ]);

  return { products, total, pageCount: Math.max(1, Math.ceil(total / perPage)) };
}

type ProductStatusLike = "DRAFT" | "ACTIVE" | "ARCHIVED";

export async function getAdminProduct(id: string) {
  return db.product.findUnique({
    where: { id },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      variants: { orderBy: [{ color: "asc" }, { size: "asc" }] },
      category: { select: { id: true, name: true } },
      brand: { select: { id: true, name: true } },
    },
  });
}

export async function getAdminCategories() {
  return db.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}

export async function getAdminBrands() {
  return db.brand.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  });
}

export async function getAdminCustomers({
  q,
  page = 1,
  perPage = 20,
}: {
  q?: string;
  page?: number;
  perPage?: number;
}) {
  const where: Prisma.UserWhereInput = {
    role: "CUSTOMER",
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { phone: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [customers, total] = await Promise.all([
    db.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        loyaltyTier: true,
        loyaltyPoints: true,
        createdAt: true,
        _count: { select: { orders: true } },
        orders: {
          where: { paymentStatus: "PAID", status: { notIn: ["CANCELLED", "RETURNED"] } },
          select: { total: true },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    db.user.count({ where }),
  ]);

  return {
    customers: customers.map(({ orders, ...customer }) => ({
      ...customer,
      spent: orders.reduce((sum, order) => sum + order.total, 0),
    })),
    total,
    pageCount: Math.max(1, Math.ceil(total / perPage)),
  };
}

export async function getAdminCoupons() {
  return db.coupon.findMany({
    include: { _count: { select: { redemptions: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function getAdminReturns() {
  return db.returnRequest.findMany({
    include: {
      user: { select: { name: true, email: true } },
      order: {
        select: {
          orderNumber: true,
          total: true,
          items: { select: { productName: true, image: true }, take: 1 },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getAdminNotifications() {
  return db.notification.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 8,
  });
}

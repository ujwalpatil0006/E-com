import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

export async function getAddresses(userId: string) {
  return db.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
}

export async function getOrderForUser(userId: string, orderNumber: string) {
  return db.order.findFirst({
    where: { userId, orderNumber },
    include: {
      items: {
        include: {
          product: {
            select: {
              slug: true,
              brand: { select: { name: true } },
              compareAtPrice: true,
            },
          },
          variant: { select: { size: true, color: true, stock: true } },
        },
      },
      address: true,
      events: { orderBy: { createdAt: "asc" } },
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
      coupon: { select: { code: true } },
      returns: { orderBy: { createdAt: "desc" } },
    },
  });
}

export async function getOrdersForUser(userId: string, limit?: number) {
  return db.order.findMany({
    where: { userId },
    include: {
      items: {
        include: {
          product: {
            select: {
              slug: true,
              brand: { select: { name: true } },
              compareAtPrice: true,
            },
          },
          variant: { select: { stock: true } },
        },
      },
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getOrdersPage(userId: string, status?: string) {
  const where: Prisma.OrderWhereInput =
    status === "active"
      ? { userId, status: { in: ["CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY"] } }
      : status === "delivered"
        ? { userId, status: "DELIVERED" }
        : status === "cancelled"
          ? { userId, status: { in: ["CANCELLED", "RETURNED"] } }
          : { userId };

  return db.order.findMany({
    where,
    include: {
      items: {
        include: {
          product: {
            select: {
              slug: true,
              brand: { select: { name: true } },
              compareAtPrice: true,
            },
          },
          variant: { select: { stock: true } },
        },
      },
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
      address: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getNotifications(userId: string, limit = 20) {
  return db.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getLoyaltyTransactions(userId: string, limit = 20) {
  return db.loyaltyTransaction.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getReturnRequests(userId: string) {
  return db.returnRequest.findMany({
    where: { userId },
    include: {
      order: {
        select: {
          orderNumber: true,
          items: { select: { productName: true, image: true }, take: 1 },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getAccountProfile(userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      image: true,
      role: true,
      loyaltyPoints: true,
      loyaltyTier: true,
      createdAt: true,
      _count: {
        select: {
          orders: true,
          addresses: true,
          notifications: true,
          wishlist: true,
        },
      },
    },
  });
}

export async function getOrderStatusCounts(userId: string) {
  return db.order.groupBy({
    by: ["status"],
    where: { userId },
    _count: { _all: true },
  });
}

export async function getUnreadNotificationCount(userId: string) {
  return db.notification.count({
    where: { userId, readAt: null },
  });
}

export async function getActiveReturnCount(userId: string) {
  return db.returnRequest.count({
    where: { userId, status: { in: ["REQUESTED", "APPROVED"] } },
  });
}

export async function getAccountSecurity(userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    select: { passwordHash: true },
  });
}

import { randomBytes } from "node:crypto";

import type { PaymentMethod, Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import {
  calculateLoyaltyPoints,
  calculateShipping,
  calculateTax,
  FREE_SHIPPING_THRESHOLD,
} from "@/lib/pricing";
import { validateCoupon } from "@/server/services/pricing";
import {
  createProviderOrder,
  getPaymentMode,
  verifyRazorpaySignature,
} from "@/server/services/payments";

export class CheckoutError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "CheckoutError";
    this.status = status;
  }
}

export type CheckoutItemInput = {
  variantId: string;
  quantity: number;
};

export type CheckoutAddressInput = {
  label?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  isDefault?: boolean;
};

type CheckoutInput = {
  userId: string;
  items: CheckoutItemInput[];
  addressId?: string;
  address?: CheckoutAddressInput;
  couponCode?: string;
  paymentMethod: PaymentMethod;
};

type ResolvedLine = {
  variantId: string;
  productId: string;
  productName: string;
  variantLabel: string | null;
  image: string | null;
  unitPrice: number;
  quantity: number;
  total: number;
  stock: number;
  sku: string;
};

function generateOrderNumber() {
  const date = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  return `VEL-${date}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export function loyaltyTierFor(points: number): "SILVER" | "GOLD" | "PLATINUM" {
  if (points >= 5000) return "PLATINUM";
  if (points >= 1000) return "GOLD";
  return "SILVER";
}

export function estimatedDelivery(orderDate = new Date()) {
  const date = new Date(orderDate);
  date.setDate(date.getDate() + 4);
  return date;
}

async function calculateCheckout({
  items,
  userId,
  couponCode,
  paymentMethod,
}: Omit<CheckoutInput, "addressId" | "address">) {
  const now = new Date();
  const uniqueQuantities = new Map<string, number>();

  for (const item of items) {
    uniqueQuantities.set(
      item.variantId,
      (uniqueQuantities.get(item.variantId) ?? 0) + item.quantity,
    );
  }

  const variants = await db.productVariant.findMany({
    where: {
      id: { in: [...uniqueQuantities.keys()] },
      isActive: true,
      product: { status: "ACTIVE", deletedAt: null },
    },
    include: {
      product: {
        include: {
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          flashSaleItems: {
            where: {
              flashSale: {
                isActive: true,
                startsAt: { lte: now },
                endsAt: { gt: now },
              },
            },
            include: { flashSale: true },
            take: 1,
          },
        },
      },
    },
  });

  if (variants.length !== uniqueQuantities.size) {
    throw new CheckoutError("One or more items are no longer available.", 409);
  }

  const lines: ResolvedLine[] = [];

  for (const variant of variants) {
    const quantity = uniqueQuantities.get(variant.id) ?? 0;
    if (quantity < 1 || quantity > 10) {
      throw new CheckoutError("Quantities must be between 1 and 10.", 400);
    }
    if (variant.stock < quantity) {
      throw new CheckoutError(
        `Only ${variant.stock} left of ${variant.product.name}. Update your bag to continue.`,
        409,
      );
    }

    const flash = variant.product.flashSaleItems[0];
    const unitPrice = flash
      ? Math.max(0, Math.round(variant.price * (1 - flash.flashSale.discountPercent / 100)))
      : variant.price;

    const variantLabel = [variant.color, variant.size].filter(Boolean).join(" · ");

    lines.push({
      variantId: variant.id,
      productId: variant.productId,
      productName: variant.product.name,
      variantLabel: variantLabel || null,
      image: variant.product.images[0]?.url ?? null,
      unitPrice,
      quantity,
      total: unitPrice * quantity,
      stock: variant.stock,
      sku: variant.sku,
    });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
  let discount = 0;
  let couponId: string | null = null;
  let couponCodeApplied: string | null = null;

  if (couponCode) {
    const result = await validateCoupon({ code: couponCode, subtotal, userId });
    if (!result.ok) {
      throw new CheckoutError(result.error, 400);
    }
    discount = result.coupon.discount;
    couponId = result.coupon.id;
    couponCodeApplied = result.coupon.code;
  }

  const shipping = calculateShipping(subtotal);
  const tax = calculateTax(Math.max(0, subtotal - discount));
  const total = Math.max(0, subtotal - discount + shipping + tax);

  return {
    lines,
    subtotal,
    discount,
    shipping,
    tax,
    total,
    couponId,
    couponCodeApplied,
    freeShippingRemaining: Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal),
    paymentMethod,
  };
}

async function awardLoyalty(
  tx: Prisma.TransactionClient,
  userId: string,
  orderId: string,
  total: number,
) {
  const points = calculateLoyaltyPoints(total);
  if (points <= 0) return;

  const existing = await tx.loyaltyTransaction.findFirst({
    where: { orderId, type: "EARNED" },
    select: { id: true },
  });
  if (existing) return;

  const user = await tx.user.findUnique({
    where: { id: userId },
    select: { loyaltyPoints: true },
  });
  if (!user) return;

  const nextPoints = user.loyaltyPoints + points;

  await tx.user.update({
    where: { id: userId },
    data: {
      loyaltyPoints: { increment: points },
      loyaltyTier: loyaltyTierFor(nextPoints),
    },
  });

  await tx.loyaltyTransaction.create({
    data: {
      userId,
      orderId,
      points,
      type: "EARNED",
      description: `Earned on order ${orderId}`,
    },
  });
}

async function redeemCoupon(
  tx: Prisma.TransactionClient,
  couponId: string,
  userId: string,
  orderId: string,
) {
  const created = await tx.couponRedemption.createMany({
    data: [{ couponId, userId, orderId }],
    skipDuplicates: true,
  });

  if (created.count > 0) {
    await tx.coupon.update({
      where: { id: couponId },
      data: { usedCount: { increment: 1 } },
    });
  }
}

export async function createCheckoutOrder(input: CheckoutInput) {
  if (!input.items.length) {
    throw new CheckoutError("Your bag is empty.", 400);
  }

  const pricing = await calculateCheckout(input);
  const orderNumber = generateOrderNumber();
  const isCod = input.paymentMethod === "COD";

  const providerOrder = isCod
    ? { provider: "COD" as const, providerOrderId: null, keyId: null, mock: false }
    : await createProviderOrder({ amount: pricing.total, receipt: orderNumber });

  const result = await db.$transaction(async (tx) => {
    let addressId: string | null = null;

    if (input.addressId) {
      const existing = await tx.address.findFirst({
        where: { id: input.addressId, userId: input.userId },
        select: { id: true },
      });
      if (!existing) {
        throw new CheckoutError("That delivery address could not be found.", 404);
      }
      addressId = existing.id;
    } else if (input.address) {
      const count = await tx.address.count({ where: { userId: input.userId } });
      const created = await tx.address.create({
        data: {
          userId: input.userId,
          label: input.address.label?.trim() || "Home",
          fullName: input.address.fullName.trim(),
          phone: input.address.phone.trim(),
          line1: input.address.line1.trim(),
          line2: input.address.line2?.trim() || null,
          city: input.address.city.trim(),
          state: input.address.state.trim(),
          postalCode: input.address.postalCode.trim(),
          country: input.address.country?.trim() || "India",
          isDefault: input.address.isDefault || count === 0,
        },
      });
      addressId = created.id;
    } else {
      throw new CheckoutError("Select or add a delivery address.", 400);
    }

    for (const line of pricing.lines) {
      const updated = await tx.productVariant.updateMany({
        where: { id: line.variantId, stock: { gte: line.quantity } },
        data: { stock: { decrement: line.quantity } },
      });

      if (updated.count !== 1) {
        throw new CheckoutError(
          `${line.productName} just sold out. Remove it from your bag to continue.`,
          409,
        );
      }
    }

    const status = isCod ? "CONFIRMED" : "PENDING_PAYMENT";

    const order = await tx.order.create({
      data: {
        orderNumber,
        userId: input.userId,
        addressId,
        status,
        paymentStatus: "PENDING",
        paymentMethod: input.paymentMethod,
        subtotal: pricing.subtotal,
        discount: pricing.discount,
        shipping: pricing.shipping,
        tax: pricing.tax,
        total: pricing.total,
        couponId: pricing.couponId,
        placedAt: new Date(),
        items: {
          create: pricing.lines.map((line) => ({
            productId: line.productId,
            variantId: line.variantId,
            productName: line.productName,
            variantLabel: line.variantLabel,
            image: line.image,
            unitPrice: line.unitPrice,
            quantity: line.quantity,
            total: line.total,
          })),
        },
        events: {
          create: [
            {
              status,
              note: isCod
                ? "Order confirmed — cash on delivery"
                : "Order created — awaiting payment",
            },
          ],
        },
        payments: {
          create: {
            provider: providerOrder.provider,
            providerOrderId: providerOrder.providerOrderId,
            amount: pricing.total,
            status: "PENDING",
            method: isCod ? "Cash on delivery" : null,
          },
        },
      },
    });

    await tx.inventoryLog.createMany({
      data: pricing.lines.map((line) => ({
        variantId: line.variantId,
        orderId: order.id,
        change: -line.quantity,
        reason: `Order ${orderNumber}`,
      })),
    });

    if (isCod) {
      if (pricing.couponId) {
        await redeemCoupon(tx, pricing.couponId, input.userId, order.id);
      }
      await awardLoyalty(tx, input.userId, order.id, pricing.total);
    }

    await tx.notification.create({
      data: {
        userId: input.userId,
        type: "ORDER",
        title: isCod ? "Order confirmed" : "Order received",
        message: isCod
          ? `Order ${orderNumber} is confirmed. Pay ${formatInr(pricing.total)} on delivery.`
          : `Order ${orderNumber} is awaiting payment.`,
        href: `/account/orders`,
      },
    });

    return order;
  });

  return {
    order: result,
    payment: {
      mock: providerOrder.mock,
      keyId: providerOrder.keyId,
      providerOrderId: providerOrder.providerOrderId,
      amount: pricing.total,
      requiresPayment: !isCod,
    },
    totals: {
      subtotal: pricing.subtotal,
      discount: pricing.discount,
      shipping: pricing.shipping,
      tax: pricing.tax,
      total: pricing.total,
    },
  };
}

export async function verifyCheckoutPayment({
  userId,
  orderNumber,
  providerPaymentId,
  signature,
}: {
  userId: string;
  orderNumber: string;
  providerPaymentId?: string;
  signature?: string;
}) {
  const order = await db.order.findFirst({
    where: { orderNumber, userId },
    include: {
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
      items: true,
    },
  });

  if (!order) {
    throw new CheckoutError("Order not found.", 404);
  }

  const payment = order.payments[0];
  if (!payment) {
    throw new CheckoutError("Payment record not found.", 404);
  }

  if (order.paymentStatus === "PAID" || payment.status === "PAID") {
    return { order, alreadyPaid: true };
  }

  if (order.paymentMethod === "COD") {
    throw new CheckoutError("Cash on delivery orders are confirmed automatically.", 400);
  }

  let paidPaymentId: string;
  let paidSignature: string | null = null;

  if (payment.provider === "MOCK") {
    if (getPaymentMode() === "live") {
      throw new CheckoutError("Mock payments are disabled in live mode.", 400);
    }
    paidPaymentId = providerPaymentId?.trim() || `mock_pay_${randomBytes(6).toString("hex")}`;
  } else if (payment.provider === "RAZORPAY") {
    if (!providerPaymentId || !signature || !payment.providerOrderId) {
      throw new CheckoutError("Payment verification details are missing.", 400);
    }
    const valid = verifyRazorpaySignature({
      providerOrderId: payment.providerOrderId,
      providerPaymentId,
      signature,
    });
    if (!valid) {
      throw new CheckoutError("Payment signature verification failed.", 400);
    }
    paidPaymentId = providerPaymentId;
    paidSignature = signature;
  } else {
    throw new CheckoutError("Unsupported payment provider.", 400);
  }

  const updatedOrder = await db.$transaction(async (tx) => {
    const updated = await tx.order.updateMany({
      where: {
        id: order.id,
        paymentStatus: "PENDING",
        status: "PENDING_PAYMENT",
      },
      data: {
        paymentStatus: "PAID",
        status: "CONFIRMED",
      },
    });

    if (updated.count === 0) {
      const current = await tx.order.findUnique({ where: { id: order.id } });
      if (!current) throw new CheckoutError("Order not found.", 404);
      return current;
    }

    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: "PAID",
        providerPaymentId: paidPaymentId,
        signature: paidSignature,
        method: "UPI / Card",
      },
    });

    await tx.orderEvent.create({
      data: {
        orderId: order.id,
        status: "CONFIRMED",
        note: "Payment verified — order confirmed",
      },
    });

    if (order.couponId) {
      await redeemCoupon(tx, order.couponId, userId, order.id);
    }

    await awardLoyalty(tx, userId, order.id, order.total);

    await tx.notification.create({
      data: {
        userId,
        type: "ORDER",
        title: "Payment received",
        message: `Order ${orderNumber} is confirmed. We'll notify you when it ships.`,
        href: `/account/orders`,
      },
    });

    const current = await tx.order.findUnique({ where: { id: order.id } });
    if (!current) throw new CheckoutError("Order not found.", 404);
    return current;
  });

  return { order: updatedOrder, alreadyPaid: false };
}

export async function getOrderTotalsPreview(input: {
  userId: string;
  items: CheckoutItemInput[];
  couponCode?: string;
}) {
  const pricing = await calculateCheckout({
    ...input,
    paymentMethod: "RAZORPAY",
  });

  return {
    lines: pricing.lines.map((line) => ({
      variantId: line.variantId,
      productId: line.productId,
      productName: line.productName,
      variantLabel: line.variantLabel,
      image: line.image,
      unitPrice: line.unitPrice,
      quantity: line.quantity,
      total: line.total,
    })),
    subtotal: pricing.subtotal,
    discount: pricing.discount,
    shipping: pricing.shipping,
    tax: pricing.tax,
    total: pricing.total,
    couponCode: pricing.couponCodeApplied,
    freeShippingRemaining: pricing.freeShippingRemaining,
  };
}

function formatInr(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value / 100);
}

export async function cancelOrder({
  userId,
  orderNumber,
  reason,
}: {
  userId: string;
  orderNumber: string;
  reason?: string;
}) {
  const order = await db.order.findFirst({
    where: { orderNumber, userId },
    include: {
      items: true,
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  if (!order) {
    throw new CheckoutError("Order not found.", 404);
  }

  if (!["PENDING_PAYMENT", "CONFIRMED", "PROCESSING"].includes(order.status)) {
    throw new CheckoutError(
      "This order can no longer be cancelled online. Please contact support.",
      400,
    );
  }

  const paid = order.paymentStatus === "PAID";

  await db.$transaction(async (tx) => {
    const updated = await tx.order.updateMany({
      where: {
        id: order.id,
        status: { in: ["PENDING_PAYMENT", "CONFIRMED", "PROCESSING"] },
      },
      data: {
        status: "CANCELLED",
        paymentStatus: paid ? "REFUNDED" : "FAILED",
      },
    });

    if (updated.count === 0) {
      throw new CheckoutError("This order has already been updated.", 409);
    }

    for (const item of order.items) {
      if (!item.variantId) continue;
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: { stock: { increment: item.quantity } },
      });
      await tx.inventoryLog.create({
        data: {
          variantId: item.variantId,
          orderId: order.id,
          change: item.quantity,
          reason: `Order ${orderNumber} cancelled`,
        },
      });
    }

    const payment = order.payments[0];
    if (payment) {
      await tx.payment.update({
        where: { id: payment.id },
        data: { status: paid ? "REFUNDED" : "FAILED" },
      });
    }

    const earned = await tx.loyaltyTransaction.findFirst({
      where: { orderId: order.id, type: "EARNED" },
    });
    if (earned) {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { loyaltyPoints: true },
      });
      const nextPoints = Math.max(0, (user?.loyaltyPoints ?? 0) - earned.points);
      await tx.user.update({
        where: { id: userId },
        data: { loyaltyPoints: nextPoints, loyaltyTier: loyaltyTierFor(nextPoints) },
      });
      await tx.loyaltyTransaction.create({
        data: {
          userId,
          orderId: order.id,
          points: -earned.points,
          type: "ADJUSTED",
          description: `Reversed on cancelled order ${orderNumber}`,
        },
      });
    }

    if (order.couponId) {
      const removed = await tx.couponRedemption.deleteMany({
        where: { couponId: order.couponId, orderId: order.id },
      });
      if (removed.count > 0) {
        await tx.coupon.update({
          where: { id: order.couponId },
          data: { usedCount: { decrement: 1 } },
        });
      }
    }

    await tx.orderEvent.create({
      data: {
        orderId: order.id,
        status: "CANCELLED",
        note: reason?.trim()
          ? `Cancelled by customer — ${reason.trim()}`
          : "Cancelled by customer",
      },
    });

    await tx.notification.create({
      data: {
        userId,
        type: "ORDER",
        title: "Order cancelled",
        message: paid
          ? `Order ${orderNumber} was cancelled. Your refund is on its way (5–7 business days).`
          : `Order ${orderNumber} was cancelled and any holds were released.`,
        href: `/account/orders/${orderNumber}`,
      },
    });
  });

  return { orderNumber, refunded: paid };
}

export async function createReturnRequest({
  userId,
  orderNumber,
  reason,
  description,
}: {
  userId: string;
  orderNumber: string;
  reason: string;
  description?: string;
}) {
  const order = await db.order.findFirst({
    where: { orderNumber, userId },
    include: {
      events: { orderBy: { createdAt: "desc" } },
      returns: { where: { status: { in: ["REQUESTED", "APPROVED"] } } },
    },
  });

  if (!order) {
    throw new CheckoutError("Order not found.", 404);
  }

  if (order.status !== "DELIVERED") {
    throw new CheckoutError("Only delivered orders can be returned.", 400);
  }

  if (order.returns.length) {
    throw new CheckoutError("A return is already in progress for this order.", 409);
  }

  const delivered = order.events.find((event) => event.status === "DELIVERED");
  if (delivered) {
    const days = (Date.now() - delivered.createdAt.getTime()) / 86_400_000;
    if (days > 15) {
      throw new CheckoutError("The 15-day return window for this order has closed.", 400);
    }
  }

  const cleanedReason = reason.trim();
  if (cleanedReason.length < 3) {
    throw new CheckoutError("Tell us why you're returning this order.", 400);
  }

  const request = await db.returnRequest.create({
    data: {
      orderId: order.id,
      userId,
      reason: cleanedReason,
      description: description?.trim() || null,
      status: "REQUESTED",
    },
  });

  await db.notification.create({
    data: {
      userId,
      type: "ORDER",
      title: "Return requested",
      message: `We received your return request for ${orderNumber}. Our team will review it within 24 hours.`,
      href: "/account/returns",
    },
  });

  return request;
}

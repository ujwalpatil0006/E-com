import type { OrderStatus, ReturnStatus } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { cancelOrder, CheckoutError } from "@/server/services/orders";

const transitions: Record<OrderStatus, OrderStatus[]> = {
  PENDING_PAYMENT: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED", "SHIPPED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["OUT_FOR_DELIVERY", "DELIVERED"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: ["RETURNED"],
  CANCELLED: [],
  RETURNED: [],
};

const statusCopy: Partial<Record<OrderStatus, string>> = {
  CONFIRMED: "Your order is confirmed and being prepared.",
  PROCESSING: "We're packing your pieces now.",
  SHIPPED: "Your order has shipped and is on its way.",
  OUT_FOR_DELIVERY: "Your order is out for delivery today.",
  DELIVERED: "Delivered — we hope you love it.",
};

export function nextAdminOrderStatuses(status: OrderStatus) {
  return transitions[status] ?? [];
}

export async function updateAdminOrderStatus({
  orderNumber,
  status,
  note,
}: {
  orderNumber: string;
  status: OrderStatus;
  note?: string;
}) {
  const order = await db.order.findUnique({
    where: { orderNumber },
    include: {
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  if (!order) throw new CheckoutError("Order not found.", 404);

  if (!transitions[order.status]?.includes(status)) {
    throw new CheckoutError(
      `Cannot move an order from ${order.status.replaceAll("_", " ").toLowerCase()} to ${status
        .replaceAll("_", " ")
        .toLowerCase()}.`,
      400,
    );
  }

  if (status === "CANCELLED") {
    return cancelOrder({
      userId: order.userId,
      orderNumber,
      reason: note ?? "Cancelled by VELORA team",
    });
  }

  if (status === "CONFIRMED" && order.paymentStatus !== "PAID" && order.paymentMethod !== "COD") {
    throw new CheckoutError("Payment is still pending for this order.", 400);
  }

  if (status === "DELIVERED" && order.paymentMethod !== "COD" && order.paymentStatus !== "PAID") {
    throw new CheckoutError("This order has not been paid.", 400);
  }

  await db.$transaction(async (tx) => {
    const payment = order.payments[0];
    const collectingCod = status === "DELIVERED" && order.paymentMethod === "COD";

    await tx.order.update({
      where: { id: order.id },
      data: {
        status,
        ...(collectingCod ? { paymentStatus: "PAID" } : {}),
        ...(note ? { notes: note } : {}),
      },
    });

    if (collectingCod && payment) {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "PAID",
          method: "Cash on delivery",
          providerPaymentId: payment.providerPaymentId ?? `cod_${order.orderNumber}`,
        },
      });
    }

    await tx.orderEvent.create({
      data: {
        orderId: order.id,
        status,
        note: note?.trim() || statusCopy[status] || `Status updated to ${status}`,
      },
    });

    if (statusCopy[status]) {
      await tx.notification.create({
        data: {
          userId: order.userId,
          type: "ORDER",
          title: `Order ${orderNumber} — ${status.replaceAll("_", " ").toLowerCase()}`,
          message: statusCopy[status]!,
          href: `/account/orders/${orderNumber}`,
        },
      });
    }
  });

  return { orderNumber, status };
}

export async function updateReturnStatus({
  returnId,
  status,
  refundAmount,
  note,
}: {
  returnId: string;
  status: ReturnStatus;
  refundAmount?: number;
  note?: string;
}) {
  const request = await db.returnRequest.findUnique({
    where: { id: returnId },
    include: {
      order: {
        include: {
          items: true,
          payments: { orderBy: { createdAt: "desc" }, take: 1 },
        },
      },
    },
  });

  if (!request) throw new CheckoutError("Return request not found.", 404);

  const allowed: Record<ReturnStatus, ReturnStatus[]> = {
    REQUESTED: ["APPROVED", "REJECTED"],
    APPROVED: ["COMPLETED", "REJECTED"],
    REJECTED: [],
    COMPLETED: [],
  };

  if (!allowed[request.status]?.includes(status)) {
    throw new CheckoutError("That return status change is not allowed.", 400);
  }

  await db.$transaction(async (tx) => {
    const paid = request.order.paymentStatus === "PAID";
    const refund = refundAmount ?? request.order.total;

    await tx.returnRequest.update({
      where: { id: returnId },
      data: {
        status,
        ...(status === "COMPLETED" ? { refundAmount: paid ? refund : 0 } : {}),
      },
    });

    if (status === "COMPLETED") {
      await tx.order.update({
        where: { id: request.orderId },
        data: {
          status: "RETURNED",
          ...(paid ? { paymentStatus: "REFUNDED" } : {}),
        },
      });

      const payment = request.order.payments[0];
      if (paid && payment) {
        await tx.payment.update({
          where: { id: payment.id },
          data: { status: "REFUNDED" },
        });
      }

      for (const item of request.order.items) {
        if (!item.variantId) continue;
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { increment: item.quantity } },
        });
        await tx.inventoryLog.create({
          data: {
            variantId: item.variantId,
            orderId: request.orderId,
            change: item.quantity,
            reason: `Return completed for ${request.order.orderNumber}`,
          },
        });
      }

      await tx.orderEvent.create({
        data: {
          orderId: request.orderId,
          status: "RETURNED",
          note: note?.trim() || "Return completed and refund processed",
        },
      });
    }

    const copy =
      status === "APPROVED"
        ? "Your return has been approved. A pickup will be scheduled shortly."
        : status === "REJECTED"
          ? "Your return request was declined. Contact support for more details."
          : "Your return is complete and the refund has been processed.";

    await tx.notification.create({
      data: {
        userId: request.userId,
        type: "ORDER",
        title: `Return ${status.toLowerCase()}`,
        message: copy,
        href: `/account/returns`,
      },
    });
  });

  return { id: returnId, status };
}

export { CheckoutError };

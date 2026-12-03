import type { OrderStatus } from "@/generated/prisma/client";

export const orderStatusLabels: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Pending payment",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RETURNED: "Returned",
};

export const orderStatusTones: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  CONFIRMED: "bg-blue-500/10 text-blue-700 border-blue-500/20",
  PROCESSING: "bg-indigo-500/10 text-indigo-700 border-indigo-500/20",
  SHIPPED: "bg-violet-500/10 text-violet-700 border-violet-500/20",
  OUT_FOR_DELIVERY: "bg-cyan-500/10 text-cyan-700 border-cyan-500/20",
  DELIVERED: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
  CANCELLED: "bg-muted text-muted-foreground border-border",
  RETURNED: "bg-rose-500/10 text-rose-700 border-rose-500/20",
};

export const fulfillmentSteps: OrderStatus[] = [
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

export function orderProgress(status: OrderStatus) {
  if (status === "CANCELLED" || status === "RETURNED") return 0;
  const index = fulfillmentSteps.indexOf(status);
  return index < 0 ? 0 : Math.round(((index + 1) / fulfillmentSteps.length) * 100);
}

export function canCancelOrder(status: OrderStatus) {
  return status === "PENDING_PAYMENT" || status === "CONFIRMED" || status === "PROCESSING";
}

export function canReturnOrder(status: OrderStatus, deliveredAt?: Date | null) {
  if (status !== "DELIVERED") return false;
  if (!deliveredAt) return true;
  const days = (Date.now() - deliveredAt.getTime()) / 86_400_000;
  return days <= 15;
}

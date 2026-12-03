import type { OrderStatus } from "@/generated/prisma/client";
import { orderStatusLabels, orderStatusTones } from "@/lib/order-status";
import { cn } from "@/lib/utils";

export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[0.62rem] font-medium",
        orderStatusTones[status],
        className,
      )}
    >
      {orderStatusLabels[status]}
    </span>
  );
}

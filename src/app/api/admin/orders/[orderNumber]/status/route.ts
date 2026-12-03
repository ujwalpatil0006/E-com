import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUser } from "@/lib/guards";
import {
  CheckoutError,
  updateAdminOrderStatus,
} from "@/server/services/admin";

const schema = z.object({
  status: z.enum([
    "PENDING_PAYMENT",
    "CONFIRMED",
    "PROCESSING",
    "SHIPPED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
    "RETURNED",
  ]),
  note: z.string().trim().max(400).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ orderNumber: string }> },
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status." }, { status: 422 });
  }

  const { orderNumber } = await params;

  try {
    const result = await updateAdminOrderStatus({
      orderNumber,
      status: parsed.data.status,
      note: parsed.data.note,
    });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof CheckoutError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("admin order status failed", error);
    return NextResponse.json({ error: "Could not update this order." }, { status: 500 });
  }
}

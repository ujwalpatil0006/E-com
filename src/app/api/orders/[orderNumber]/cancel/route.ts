import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUser } from "@/lib/guards";
import { rateLimit } from "@/lib/rate-limit";
import { cancelOrder, CheckoutError } from "@/server/services/orders";

const schema = z.object({
  reason: z.string().trim().max(300).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ orderNumber: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  }

  const limit = rateLimit(`cancel-order:${user.id}`, { limit: 8, windowMs: 60_000 });
  if (!limit.success) {
    return NextResponse.json({ error: "Too many attempts. Try again shortly." }, { status: 429 });
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 422 });
  }

  const { orderNumber } = await params;

  try {
    const result = await cancelOrder({
      userId: user.id,
      orderNumber,
      reason: parsed.data.reason,
    });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof CheckoutError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("cancel order failed", error);
    return NextResponse.json({ error: "Could not cancel this order." }, { status: 500 });
  }
}

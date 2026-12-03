import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/guards";
import { rateLimit } from "@/lib/rate-limit";
import { previewSchema } from "@/schemas/checkout";
import { CheckoutError, getOrderTotalsPreview } from "@/server/services/orders";

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Please sign in to check out." }, { status: 401 });
  }

  const limit = rateLimit(`checkout-preview:${user.id}`, {
    limit: 60,
    windowMs: 60_000,
  });
  if (!limit.success) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = previewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cart." }, { status: 422 });
  }

  try {
    const totals = await getOrderTotalsPreview({
      userId: user.id,
      items: parsed.data.items,
      couponCode: parsed.data.couponCode || undefined,
    });

    return NextResponse.json(totals);
  } catch (error) {
    if (error instanceof CheckoutError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("checkout preview failed", error);
    return NextResponse.json(
      { error: "Could not price your bag. Please try again." },
      { status: 500 },
    );
  }
}

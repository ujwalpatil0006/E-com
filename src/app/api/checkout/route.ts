import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/guards";
import { rateLimit } from "@/lib/rate-limit";
import { checkoutSchema } from "@/schemas/checkout";
import { CheckoutError, createCheckoutOrder } from "@/server/services/orders";

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Please sign in to check out." }, { status: 401 });
  }

  const limit = rateLimit(`checkout:${user.id}`, { limit: 10, windowMs: 60_000 });
  if (!limit.success) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a moment and try again." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check your details and try again.",
        fields: parsed.error.flatten().fieldErrors,
      },
      { status: 422 },
    );
  }

  try {
    const result = await createCheckoutOrder({
      userId: user.id,
      items: parsed.data.items,
      addressId: parsed.data.addressId,
      address: parsed.data.address
        ? {
            ...parsed.data.address,
            line2: parsed.data.address.line2 || undefined,
          }
        : undefined,
      couponCode: parsed.data.couponCode || undefined,
      paymentMethod: parsed.data.paymentMethod,
    });

    return NextResponse.json(
      {
        orderNumber: result.order.orderNumber,
        orderId: result.order.id,
        payment: result.payment,
        totals: result.totals,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof CheckoutError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("checkout failed", error);
    return NextResponse.json(
      { error: "We couldn't place your order. Please try again." },
      { status: 500 },
    );
  }
}

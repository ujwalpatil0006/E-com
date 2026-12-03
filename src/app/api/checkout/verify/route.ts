import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/guards";
import { rateLimit } from "@/lib/rate-limit";
import { verifySchema } from "@/schemas/checkout";
import { CheckoutError, verifyCheckoutPayment } from "@/server/services/orders";

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
  }

  const limit = rateLimit(`checkout-verify:${user.id}`, {
    limit: 20,
    windowMs: 60_000,
  });
  if (!limit.success) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a moment." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payment details." }, { status: 422 });
  }

  try {
    const result = await verifyCheckoutPayment({
      userId: user.id,
      orderNumber: parsed.data.orderNumber,
      providerPaymentId: parsed.data.razorpayPaymentId,
      signature: parsed.data.razorpaySignature,
    });

    return NextResponse.json({
      orderNumber: result.order.orderNumber,
      status: result.order.status,
      alreadyPaid: result.alreadyPaid,
    });
  } catch (error) {
    if (error instanceof CheckoutError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("payment verification failed", error);
    return NextResponse.json(
      { error: "We couldn't verify this payment. Please contact support." },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUser } from "@/lib/guards";
import { rateLimit } from "@/lib/rate-limit";
import {
  CheckoutError,
  createReturnRequest,
} from "@/server/services/orders";

const schema = z.object({
  reason: z.string().trim().min(3).max(120),
  description: z.string().trim().max(600).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ orderNumber: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  }

  const limit = rateLimit(`return-order:${user.id}`, { limit: 8, windowMs: 60_000 });
  if (!limit.success) {
    return NextResponse.json({ error: "Too many attempts. Try again shortly." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Tell us why you're returning this order." }, { status: 422 });
  }

  const { orderNumber } = await params;

  try {
    await createReturnRequest({
      userId: user.id,
      orderNumber,
      reason: parsed.data.reason,
      description: parsed.data.description,
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (error instanceof CheckoutError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("return request failed", error);
    return NextResponse.json({ error: "Could not submit your return request." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { z } from "zod";

import { auth } from "@/lib/auth";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { validateCoupon } from "@/server/services/pricing";

const schema = z.object({
  code: z.string().min(1).max(40),
  subtotal: z.number().int().nonnegative(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = rateLimit(`coupon:${ip}`, { limit: 20, windowMs: 60_000 });

  if (!limit.success) {
    return NextResponse.json({ error: "Too many attempts. Try again shortly." }, { status: 429 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid coupon request" }, { status: 422 });
  }

  const session = await auth();
  const result = await validateCoupon({
    code: parsed.data.code,
    subtotal: parsed.data.subtotal,
    userId: session?.user?.id,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 422 });
  }

  return NextResponse.json({ coupon: result.coupon });
}

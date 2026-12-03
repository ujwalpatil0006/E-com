import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { registerSchema } from "@/schemas/auth";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = rateLimit(`register:${ip}`, { limit: 5, windowMs: 60_000 });

  if (!limit.success) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again in a minute." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid details", issues: parsed.error.flatten() },
      { status: 422 },
    );
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await db.user.findUnique({ where: { email } });

  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 },
    );
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  const user = await db.user.create({
    data: {
      name: parsed.data.name,
      email,
      passwordHash,
      cart: { create: {} },
      notifications: {
        create: {
          type: "SYSTEM",
          title: "Welcome to VELORA",
          message: "Your account is ready. Use WELCOME200 for ₹200 off your first order.",
          href: "/shop",
        },
      },
    },
    select: { id: true, name: true, email: true },
  });

  return NextResponse.json({ user }, { status: 201 });
}

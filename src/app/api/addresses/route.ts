import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/guards";
import { rateLimit } from "@/lib/rate-limit";
import { checkoutAddressSchema } from "@/schemas/checkout";
import { getAddresses } from "@/server/repositories/account";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });

  return NextResponse.json({ addresses: await getAddresses(user.id) });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });

  const limit = rateLimit(`address-create:${user.id}`, { limit: 15, windowMs: 60_000 });
  if (!limit.success) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = checkoutAddressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Check the address details.", fields: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  const data = parsed.data;
  const count = await db.address.count({ where: { userId: user.id } });
  const makeDefault = data.isDefault || count === 0;

  const address = await db.$transaction(async (tx) => {
    if (makeDefault) {
      await tx.address.updateMany({
        where: { userId: user.id, isDefault: true },
        data: { isDefault: false },
      });
    }

    return tx.address.create({
      data: {
        userId: user.id,
        label: data.label?.trim() || "Home",
        fullName: data.fullName,
        phone: data.phone,
        line1: data.line1,
        line2: data.line2 || null,
        city: data.city,
        state: data.state,
        postalCode: data.postalCode,
        country: data.country || "India",
        isDefault: makeDefault,
      },
    });
  });

  return NextResponse.json({ address }, { status: 201 });
}

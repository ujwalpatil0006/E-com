import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/guards";

const schema = z
  .object({
    id: z.string().min(1).optional(),
    all: z.boolean().optional(),
  })
  .refine((data) => data.all || data.id, { message: "Nothing to mark" });

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 422 });
  }

  const where = parsed.data.all
    ? { userId: user.id, readAt: null }
    : { userId: user.id, id: parsed.data.id, readAt: null };

  const result = await db.notification.updateMany({
    where,
    data: { readAt: new Date() },
  });

  return NextResponse.json({ updated: result.count });
}

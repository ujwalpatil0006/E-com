import { NextResponse } from "next/server";

import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const checks: Record<string, unknown> = {
    DATABASE_URL: Boolean(process.env.DATABASE_URL),
    AUTH_SECRET: Boolean(process.env.AUTH_SECRET),
  };

  try {
    const productCount = await db.product.count();
    checks.database = "ok";
    checks.products = productCount;

    return NextResponse.json({ ok: true, checks }, { status: 200 });
  } catch (error) {
    checks.database = "error";
    checks.error = error instanceof Error ? error.message : String(error);

    return NextResponse.json({ ok: false, checks }, { status: 503 });
  }
}

import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/guards";

const schema = z.object({ isActive: z.boolean() });

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 422 });
  }

  const { id } = await params;

  try {
    await db.coupon.update({
      where: { id },
      data: { isActive: parsed.data.isActive },
    });
    revalidatePath("/admin/coupons");
    revalidatePath("/deals");
    return NextResponse.json({ updated: true });
  } catch {
    return NextResponse.json({ error: "Could not update this coupon." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await params;

  try {
    await db.coupon.delete({ where: { id } });
    revalidatePath("/admin/coupons");
    revalidatePath("/deals");
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: "This coupon could not be removed." },
      { status: 500 },
    );
  }
}

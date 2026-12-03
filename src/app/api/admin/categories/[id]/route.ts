import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/guards";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(240).optional().or(z.literal("")),
  image: z.string().trim().url().optional().or(z.literal("")),
  isFeatured: z.boolean().default(false),
});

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
    return NextResponse.json({ error: "Please check the category details." }, { status: 422 });
  }

  const { id } = await params;

  try {
    await db.category.update({
      where: { id },
      data: {
        name: parsed.data.name,
        description: parsed.data.description?.trim() || null,
        image: parsed.data.image?.trim() || null,
        isFeatured: parsed.data.isFeatured,
      },
    });
    revalidatePath("/admin/catalog");
    revalidatePath("/");
    revalidatePath("/shop");
    return NextResponse.json({ updated: true });
  } catch {
    return NextResponse.json({ error: "Could not update this category." }, { status: 500 });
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
    const count = await db.product.count({ where: { categoryId: id } });
    if (count > 0) {
      return NextResponse.json(
        { error: `Move ${count} product${count === 1 ? "" : "s"} to another category first.` },
        { status: 409 },
      );
    }
    await db.category.delete({ where: { id } });
    revalidatePath("/admin/catalog");
    revalidatePath("/");
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json({ error: "Could not remove this category." }, { status: 500 });
  }
}

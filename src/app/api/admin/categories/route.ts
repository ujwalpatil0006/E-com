import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/guards";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words separated by dashes")
    .optional()
    .or(z.literal("")),
  description: z.string().trim().max(240).optional().or(z.literal("")),
  image: z.string().trim().url().optional().or(z.literal("")),
  isFeatured: z.boolean().default(false),
});

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 80);
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the category details." }, { status: 422 });
  }

  const input = parsed.data;

  try {
    const category = await db.category.create({
      data: {
        name: input.name,
        slug: input.slug || slugify(input.name),
        description: input.description?.trim() || null,
        image: input.image?.trim() || null,
        isFeatured: input.isFeatured,
      },
    });
    revalidatePath("/admin/catalog");
    revalidatePath("/");
    revalidatePath("/shop");
    return NextResponse.json({ id: category.id }, { status: 201 });
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") {
      return NextResponse.json({ error: "That slug is already in use." }, { status: 409 });
    }
    return NextResponse.json({ error: "Could not create this category." }, { status: 500 });
  }
}

import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/guards";

const schema = z
  .object({
    code: z
      .string()
      .trim()
      .min(3)
      .max(24)
      .regex(/^[A-Za-z0-9]+$/, "Codes can use letters and numbers only"),
    description: z.string().trim().max(160).optional().or(z.literal("")),
    type: z.enum(["PERCENTAGE", "FIXED"]),
    value: z.number().int().min(1),
    minOrderValue: z.number().int().min(0).default(0),
    maxDiscount: z.number().int().min(0).nullable().optional(),
    usageLimit: z.number().int().min(1).nullable().optional(),
    startsAt: z.string().datetime(),
    expiresAt: z.string().datetime(),
    isActive: z.boolean().default(true),
  })
  .refine((data) => new Date(data.expiresAt) > new Date(data.startsAt), {
    message: "Expiry must be after the start date.",
    path: ["expiresAt"],
  })
  .refine((data) => data.type !== "PERCENTAGE" || data.value <= 90, {
    message: "Percentage discounts are capped at 90%.",
    path: ["value"],
  });

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Please check the coupon details.";
    return NextResponse.json({ error: message }, { status: 422 });
  }

  const input = parsed.data;

  try {
    const coupon = await db.coupon.create({
      data: {
        code: input.code.toUpperCase(),
        description: input.description?.trim() || null,
        type: input.type,
        value: input.value,
        minOrderValue: input.minOrderValue,
        maxDiscount: input.maxDiscount ?? null,
        usageLimit: input.usageLimit ?? null,
        startsAt: new Date(input.startsAt),
        expiresAt: new Date(input.expiresAt),
        isActive: input.isActive,
      },
    });

    revalidatePath("/admin/coupons");
    revalidatePath("/deals");

    return NextResponse.json({ id: coupon.id, code: coupon.code }, { status: 201 });
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") {
      return NextResponse.json({ error: "That coupon code already exists." }, { status: 409 });
    }
    console.error("coupon create failed", error);
    return NextResponse.json({ error: "Could not create this coupon." }, { status: 500 });
  }
}

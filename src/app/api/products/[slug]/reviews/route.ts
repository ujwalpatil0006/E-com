import { NextResponse } from "next/server";
import { z } from "zod";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { createProductReview, ReviewError } from "@/server/services/reviews";

const schema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(80).optional().or(z.literal("")),
  comment: z.string().trim().min(10).max(1200),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in to write a review." }, { status: 401 });
  }

  const limit = rateLimit(`review:${session.user.id}`, {
    limit: 5,
    windowMs: 60 * 60 * 1000,
  });

  if (!limit.success) {
    return NextResponse.json(
      { error: "You've submitted a lot of reviews. Try again later." },
      { status: 429 },
    );
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Add a rating and at least 10 characters of feedback." },
      { status: 422 },
    );
  }

  const { slug } = await params;
  const product = await db.product.findFirst({
    where: { slug, status: "ACTIVE", deletedAt: null },
    select: { id: true },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  try {
    const review = await createProductReview({
      userId: session.user.id,
      productId: product.id,
      rating: parsed.data.rating,
      title: parsed.data.title || undefined,
      comment: parsed.data.comment,
    });
    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    if (error instanceof ReviewError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("review create failed", error);
    return NextResponse.json({ error: "Could not publish your review." }, { status: 500 });
  }
}

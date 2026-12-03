import { db } from "@/lib/db";

export class ReviewError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "ReviewError";
    this.status = status;
  }
}

export async function getReviewEligibility(userId: string, productId: string) {
  const [existing, deliveredItem] = await Promise.all([
    db.review.findUnique({
      where: { productId_userId: { productId, userId } },
      select: { id: true },
    }),
    db.orderItem.findFirst({
      where: {
        productId,
        order: { userId, status: "DELIVERED" },
      },
      orderBy: { order: { createdAt: "desc" } },
      select: { orderId: true },
    }),
  ]);

  return {
    hasReviewed: Boolean(existing),
    canReview: Boolean(deliveredItem) && !existing,
    orderId: deliveredItem?.orderId ?? null,
  };
}

export async function createProductReview({
  userId,
  productId,
  rating,
  title,
  comment,
}: {
  userId: string;
  productId: string;
  rating: number;
  title?: string;
  comment: string;
}) {
  const product = await db.product.findUnique({
    where: { id: productId },
    select: { id: true, name: true, slug: true, status: true },
  });

  if (!product || product.status !== "ACTIVE") {
    throw new ReviewError("Product not found.", 404);
  }

  const eligibility = await getReviewEligibility(userId, productId);

  if (eligibility.hasReviewed) {
    throw new ReviewError("You have already reviewed this product.", 409);
  }

  if (!eligibility.canReview) {
    throw new ReviewError("Reviews open after your order is delivered.", 403);
  }

  const review = await db.$transaction(async (tx) => {
    const created = await tx.review.create({
      data: {
        productId,
        userId,
        orderId: eligibility.orderId,
        rating,
        title: title?.trim() || null,
        comment: comment.trim(),
        isVerified: true,
      },
    });

    const aggregate = await tx.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await tx.product.update({
      where: { id: productId },
      data: {
        ratingAvg: aggregate._avg.rating ?? 0,
        ratingCount: aggregate._count.rating,
      },
    });

    await tx.notification.create({
      data: {
        userId,
        type: "SYSTEM",
        title: "Thanks for your review",
        message: `Your review of ${product.name} is live. It helps other members choose well.`,
        href: `/product/${product.slug}#reviews`,
      },
    });

    return created;
  });

  return { id: review.id };
}

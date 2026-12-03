import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, ChevronRight, Home, Sparkles } from "lucide-react";

import { ProductCard } from "@/components/store/product-card";
import { ProductGallery } from "@/components/store/product-gallery";
import { ProductPurchase } from "@/components/store/product-purchase";
import { ProductViewTracker } from "@/components/store/product-view-tracker";
import { RatingStars } from "@/components/store/rating-stars";
import { ReviewForm } from "@/components/store/review-form";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { discountPercent, formatCompact, formatCurrency, formatDate } from "@/lib/format";
import { getProductBySlug, getRelatedProducts } from "@/server/repositories/catalog";
import { getReviewEligibility } from "@/server/services/reviews";

type PageParams = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) return { title: "Product not found" };

  return {
    title: product.name,
    description: product.shortDescription ?? product.description.slice(0, 155),
    openGraph: {
      title: `${product.name} · ${product.brand.name}`,
      description: product.shortDescription ?? product.description.slice(0, 155),
      images: product.images[0] ? [{ url: product.images[0].url }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<PageParams> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const [related, session] = await Promise.all([
    getRelatedProducts(product.id, product.categoryId, 4),
    auth(),
  ]);
  const reviewEligibility = session?.user?.id
    ? await getReviewEligibility(session.user.id, product.id)
    : null;
  const flashSale = product.flashSaleItems[0]?.flashSale ?? null;
  const primaryImage = product.images[0]?.url ?? "";
  const discount = discountPercent(product.basePrice, product.compareAtPrice);
  const specs =
    product.specs && typeof product.specs === "object" && !Array.isArray(product.specs)
      ? Object.entries(product.specs as Record<string, string>)
      : [];

  return (
    <div>
      <ProductViewTracker
        product={{
          id: product.id,
          slug: product.slug,
          name: product.name,
          brand: product.brand.name,
          image: primaryImage,
          price: product.basePrice,
        }}
      />

      <div className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center gap-1.5 px-4 py-3 text-[0.68rem] text-muted-foreground sm:px-6 lg:px-10">
          <Link href="/" className="inline-flex items-center gap-1 hover:text-ink">
            <Home className="size-3" />
            Home
          </Link>
          <ChevronRight className="size-3" />
          <Link href="/shop" className="hover:text-ink">
            Shop
          </Link>
          <ChevronRight className="size-3" />
          <Link href={`/shop?category=${product.category.slug}`} className="hover:text-ink">
            {product.category.name}
          </Link>
          <ChevronRight className="size-3" />
          <span className="truncate text-ink">{product.name}</span>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
          <ProductGallery
            images={product.images}
            name={product.name}
            badge={product.isNewArrival ? "New arrival" : discount > 0 ? `−${discount}%` : undefined}
          />

          <div>
            <div className="mb-3 flex items-center gap-2">
              <RatingStars rating={product.ratingAvg} size="sm" />
              <a href="#reviews" className="text-xs text-muted-foreground hover:text-ink">
                {product.ratingAvg.toFixed(1)} · {formatCompact(product.ratingCount)} reviews
              </a>
              <span className="text-border">|</span>
              <span className="text-xs text-muted-foreground">
                {formatCompact(product.soldCount)} sold
              </span>
            </div>

            <ProductPurchase
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                brand: product.brand.name,
                basePrice: product.basePrice,
                compareAtPrice: product.compareAtPrice,
                image: primaryImage,
              }}
              variants={product.variants.map((variant) => ({
                id: variant.id,
                size: variant.size,
                color: variant.color,
                colorHex: variant.colorHex,
                price: variant.price,
                stock: variant.stock,
                sku: variant.sku,
              }))}
              flashSale={
                flashSale
                  ? {
                      discountPercent: flashSale.discountPercent,
                      endsAt: flashSale.endsAt,
                      title: flashSale.title,
                    }
                  : null
              }
            />
          </div>
        </div>

        <div className="mt-14 grid gap-10 border-t border-border pt-10 lg:grid-cols-[1fr_360px]">
          <div>
            <h2 className="font-heading text-xl font-semibold text-ink">The details</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
              {product.description}
            </p>

            {product.features.length ? (
              <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {product.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-ink/80">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary/10">
                      <Check className="size-3 text-primary" />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            ) : null}

            {specs.length ? (
              <div className="mt-8 overflow-hidden rounded-xl border border-border">
                <table className="w-full text-sm">
                  <tbody>
                    {specs.map(([key, value], index) => (
                      <tr key={key} className={index % 2 ? "bg-muted/30" : "bg-white"}>
                        <th className="w-40 px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                          {key}
                        </th>
                        <td className="px-4 py-3 text-ink">{value}</td>
                      </tr>
                    ))}
                    {product.warranty ? (
                      <tr className={specs.length % 2 ? "bg-muted/30" : "bg-white"}>
                        <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                          Warranty
                        </th>
                        <td className="px-4 py-3 text-ink">{product.warranty}</td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>

          {product.bundles.length ? (
            <aside>
              <div className="rounded-2xl border border-border bg-white p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-primary uppercase">
                  <Sparkles className="size-3.5" />
                  Complete the look
                </p>
                {product.bundles.map((bundle) => {
                  const bundled = bundle.bundledProduct;
                  const bundledPrice = bundled.variants.length
                    ? Math.min(...bundled.variants.map((variant) => variant.price))
                    : bundled.basePrice;
                  const combo = Math.round(
                    (product.basePrice + bundledPrice) * (1 - bundle.discountPercent / 100),
                  );
                  return (
                    <div key={bundle.id} className="mt-4">
                      <div className="flex gap-2">
                        <div className="relative aspect-[4/5] w-1/2 overflow-hidden rounded-lg bg-muted">
                          <Image
                            src={primaryImage}
                            alt={product.name}
                            fill
                            sizes="120px"
                            className="object-cover"
                          />
                        </div>
                        <div className="relative aspect-[4/5] w-1/2 overflow-hidden rounded-lg bg-muted">
                          <Image
                            src={bundled.images[0]?.url ?? ""}
                            alt={bundled.name}
                            fill
                            sizes="120px"
                            className="object-cover"
                          />
                        </div>
                      </div>
                      <p className="mt-3 text-sm font-medium text-ink">{bundle.name}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-sm font-semibold text-ink">
                          {formatCurrency(combo)}
                        </span>
                        <span className="text-xs text-muted-foreground line-through">
                          {formatCurrency(product.basePrice + bundledPrice)}
                        </span>
                        <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[0.6rem] font-semibold text-primary">
                          −{bundle.discountPercent}%
                        </span>
                      </div>
                      <Button
                        variant="outline"
                        className="mt-3 h-9 w-full gap-1.5 text-xs"
                        render={
                          <Link href={`/product/${bundled.slug}`}>
                            View the set
                            <ArrowRight className="size-3.5" />
                          </Link>
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </aside>
          ) : null}
        </div>

        <section id="reviews" className="mt-14 border-t border-border pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[0.65rem] tracking-[0.22em] text-primary uppercase">
                Community
              </p>
              <h2 className="mt-1.5 font-heading text-2xl font-semibold text-ink">
                Reviews & ratings
              </h2>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 py-2.5">
              <span className="font-heading text-3xl font-semibold text-ink">
                {product.ratingAvg.toFixed(1)}
              </span>
              <div>
                <RatingStars rating={product.ratingAvg} />
                <p className="text-[0.65rem] text-muted-foreground">
                  {formatCompact(product.ratingCount)} verified reviews
                </p>
              </div>
            </div>
          </div>

          {reviewEligibility?.canReview ? (
            <div className="mt-5">
              <ReviewForm slug={product.slug} />
            </div>
          ) : null}
          {reviewEligibility?.hasReviewed ? (
            <p className="mt-4 inline-flex rounded-full border border-border bg-white px-2.5 py-1 text-[0.65rem] text-muted-foreground">
              You&apos;ve reviewed this product. Thank you.
            </p>
          ) : null}

          {product.reviews.length ? (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {product.reviews.map((review) => (
                <article key={review.id} className="rounded-xl border border-border bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="grid size-9 place-items-center rounded-full bg-ink text-xs font-semibold text-white">
                        {(review.user.name ?? "V")
                          .split(" ")
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join("")}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-ink">{review.user.name ?? "Member"}</p>
                        <p className="text-[0.65rem] text-muted-foreground">
                          {formatDate(review.createdAt)}
                          {review.isVerified ? " · Verified purchase" : ""}
                        </p>
                      </div>
                    </div>
                    <RatingStars rating={review.rating} size="xs" />
                  </div>
                  {review.title ? (
                    <p className="mt-3 text-sm font-medium text-ink">{review.title}</p>
                  ) : null}
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {review.comment}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-6 rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No reviews yet. Be the first to share your experience.
            </p>
          )}
        </section>

        {related.length ? (
          <section className="mt-14 border-t border-border pt-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[0.65rem] tracking-[0.22em] text-primary uppercase">
                  You may also like
                </p>
                <h2 className="mt-1.5 font-heading text-2xl font-semibold text-ink">
                  More from {product.category.name}
                </h2>
              </div>
              <Link
                href={`/shop?category=${product.category.slug}`}
                className="inline-flex items-center gap-1 text-sm font-medium text-ink hover:text-primary"
              >
                View all
                <ArrowRight className="size-4" />
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Reveal } from "@/components/motion/reveal";
import { ProductCard } from "@/components/store/product-card";
import { ProductDetail } from "@/components/store/product-detail";
import { ProductViewTracker } from "@/components/store/product-view-tracker";
import { RatingStars } from "@/components/store/rating-stars";
import { ReviewForm } from "@/components/store/review-form";
import { auth } from "@/lib/auth";
import { discountPercent, formatCompact, formatCurrency, formatDate } from "@/lib/format";
import { getProductBySlug, getRelatedProducts } from "@/server/repositories/catalog";
import { getReviewEligibility } from "@/server/services/reviews";

type PageParams = { slug: string };

/** Presentation copy — material care guidance per world of the house. */
const CARE_GUIDANCE: Record<string, string> = {
  women:
    "Dry clean only. Steam rather than press so the surface of the cloth stays even, and store on a wide hanger away from direct light. Knitwear should be folded, never hung.",
  men:
    "Dry clean only. Brush the cloth after wear and rest the piece between outings. Store on a wide hanger; cotton ripstop can be machine washed cold, inside out.",
  footwear:
    "Brush with a soft horsehair brush after wear and condition twice a season with a neutral cream. Cedar trees hold the shape. Never dry leather near a radiator.",
  accessories:
    "Wipe leather with a dry cloth and condition sparingly. Keep tortoiseshell and metal away from alcohol-based cleaners, and store the piece in its dust bag.",
  beauty:
    "Store away from direct light and heat. Patch test before first use. For external use only; discontinue if irritation occurs.",
  tech:
    "Wipe with a dry microfibre cloth. Keep away from moisture and extreme heat, and charge with the supplied cable only.",
};

const DEFAULT_CARE =
  "Care instructions are included with every order. For anything else, our client care team is glad to advise before you buy.";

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

      <nav
        aria-label="Breadcrumb"
        className="container-page flex flex-wrap items-center gap-2 py-5 text-[0.58rem] tracking-[0.2em] text-stone uppercase"
      >
        <Link href="/" className="transition-colors hover:text-ink">
          Home
        </Link>
        <span aria-hidden>/</span>
        <Link href="/shop" className="transition-colors hover:text-ink">
          Shop
        </Link>
        <span aria-hidden>/</span>
        <Link
          href={`/shop?category=${product.category.slug}`}
          className="transition-colors hover:text-ink"
        >
          {product.category.name}
        </Link>
        <span aria-hidden>/</span>
        <span className="truncate text-ink">{product.name}</span>
      </nav>

      <div className="container-page pb-16">
        <ProductDetail
          images={product.images}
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
          badge={
            product.isNewArrival ? "New arrival" : discount > 0 ? `−${discount}%` : undefined
          }
          flashSale={
            flashSale
              ? {
                  discountPercent: flashSale.discountPercent,
                  endsAt: flashSale.endsAt,
                  title: flashSale.title,
                }
              : null
          }
        >
          <div className="mb-5 flex items-center gap-3">
            <RatingStars rating={product.ratingAvg} size="sm" />
            <a href="#reviews" className="text-[0.65rem] text-stone hover:text-ink">
              {product.ratingAvg.toFixed(1)} · {formatCompact(product.ratingCount)} reviews
            </a>
            <span aria-hidden className="h-3 w-px bg-ink/15" />
            <span className="text-[0.65rem] text-stone">
              {formatCompact(product.soldCount)} sold
            </span>
          </div>
        </ProductDetail>

        {/* Details */}
        <section className="mt-20 grid gap-12 border-t border-ink/10 pt-14 lg:grid-cols-[1fr_340px]">
          <div>
            <p className="eyebrow text-stone">The details</p>
            <h2 className="mt-4 font-heading text-[1.9rem] leading-tight">Considered in every seam</h2>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-stone">{product.description}</p>

            {product.features.length ? (
              <ul className="mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {product.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-3 border-b border-ink/10 pb-3 text-[0.8rem] text-ink/85"
                  >
                    <span aria-hidden className="mt-1.5 size-1 shrink-0 bg-ink" />
                    {feature}
                  </li>
                ))}
              </ul>
            ) : null}

            {specs.length ? (
              <dl className="mt-10 grid gap-x-10 gap-y-3 sm:grid-cols-2">
                {specs.map(([key, value]) => (
                  <div key={key} className="flex items-baseline justify-between gap-4 border-b border-ink/10 py-2">
                    <dt className="text-[0.62rem] tracking-[0.16em] text-stone uppercase">{key}</dt>
                    <dd className="text-right text-[0.78rem] text-ink">{value}</dd>
                  </div>
                ))}
                {product.warranty ? (
                  <div className="flex items-baseline justify-between gap-4 border-b border-ink/10 py-2">
                    <dt className="text-[0.62rem] tracking-[0.16em] text-stone uppercase">
                      Warranty
                    </dt>
                    <dd className="text-right text-[0.78rem] text-ink">{product.warranty}</dd>
                  </div>
                ) : null}
              </dl>
            ) : null}

            <div className="mt-10 grid gap-8 border-t border-ink/10 pt-8 sm:grid-cols-2">
              <div>
                <p className="eyebrow text-stone">Composition &amp; care</p>
                <p className="mt-3 text-[0.8rem] leading-7 text-stone">
                  {CARE_GUIDANCE[product.category.slug] ?? DEFAULT_CARE}
                </p>
              </div>
              <div>
                <p className="eyebrow text-stone">The house guarantee</p>
                <p className="mt-3 text-[0.8rem] leading-7 text-stone">
                  Repairs and alterations are offered for the life of the piece. Returns are free
                  within seven days of delivery, collected from your door.
                </p>
                <Link
                  href="/contact"
                  className="link-underline mt-4 inline-flex text-[0.6rem] tracking-[0.2em] uppercase"
                >
                  Speak to client care
                </Link>
              </div>
            </div>
          </div>

          {product.bundles.length ? (
            <aside>
              <p className="eyebrow text-stone">Styled together</p>
              {product.bundles.map((bundle) => {
                const bundled = bundle.bundledProduct;
                const bundledPrice = bundled.variants.length
                  ? Math.min(...bundled.variants.map((variant) => variant.price))
                  : bundled.basePrice;
                const combo = Math.round(
                  (product.basePrice + bundledPrice) * (1 - bundle.discountPercent / 100),
                );
                return (
                  <div key={bundle.id} className="mt-5">
                    <div className="flex gap-2">
                      <div className="relative aspect-[4/5] w-1/2 overflow-hidden bg-muted">
                        <Image
                          src={primaryImage}
                          alt={product.name}
                          fill
                          sizes="160px"
                          className="object-cover"
                        />
                      </div>
                      <div className="relative aspect-[4/5] w-1/2 overflow-hidden bg-muted">
                        <Image
                          src={bundled.images[0]?.url ?? ""}
                          alt={bundled.name}
                          fill
                          sizes="160px"
                          className="object-cover"
                        />
                      </div>
                    </div>
                    <p className="mt-4 font-heading text-lg leading-tight">{bundle.name}</p>
                    <div className="mt-2 flex flex-wrap items-baseline gap-2">
                      <span className="text-sm tabular-nums">{formatCurrency(combo)}</span>
                      <span className="text-[0.7rem] tabular-nums text-stone line-through">
                        {formatCurrency(product.basePrice + bundledPrice)}
                      </span>
                      <span className="text-[0.56rem] tracking-[0.16em] text-clay uppercase">
                        −{bundle.discountPercent}%
                      </span>
                    </div>
                    <Link
                      href={`/product/${bundled.slug}`}
                      className="link-underline mt-3 inline-flex text-[0.6rem] tracking-[0.2em] uppercase"
                    >
                      View the set
                    </Link>
                  </div>
                );
              })}
            </aside>
          ) : null}
        </section>

        {/* Reviews */}
        <section id="reviews" className="mt-20 border-t border-ink/10 pt-14">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-stone">Client notes</p>
              <h2 className="mt-4 font-heading text-[1.9rem] leading-tight">Reviews</h2>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-heading text-4xl leading-none">
                {product.ratingAvg.toFixed(1)}
              </span>
              <div>
                <RatingStars rating={product.ratingAvg} />
                <p className="mt-1 text-[0.6rem] tracking-[0.12em] text-stone uppercase">
                  {formatCompact(product.ratingCount)} verified reviews
                </p>
              </div>
            </div>
          </div>

          {reviewEligibility?.canReview ? (
            <div className="mt-8 border border-ink/10 p-5 sm:p-7">
              <ReviewForm slug={product.slug} />
            </div>
          ) : null}
          {reviewEligibility?.hasReviewed ? (
            <p className="mt-6 text-[0.65rem] tracking-[0.16em] text-stone uppercase">
              You&apos;ve reviewed this product. Thank you.
            </p>
          ) : null}

          {product.reviews.length ? (
            <div className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
              {product.reviews.map((review) => (
                <article key={review.id} className="border-t border-ink/10 pt-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm text-ink">{review.user.name ?? "Member"}</p>
                      <p className="mt-1 text-[0.6rem] tracking-[0.12em] text-stone uppercase">
                        {formatDate(review.createdAt)}
                        {review.isVerified ? " · Verified purchase" : ""}
                      </p>
                    </div>
                    <RatingStars rating={review.rating} size="xs" />
                  </div>
                  {review.title ? (
                    <p className="mt-4 text-sm text-ink">{review.title}</p>
                  ) : null}
                  <p className="mt-2 text-sm leading-7 text-stone">{review.comment}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-8 border-t border-ink/10 pt-8 text-sm text-stone">
              No reviews yet. Be the first to share your experience.
            </p>
          )}
        </section>

        {related.length ? (
          <section className="mt-20 border-t border-ink/10 pt-14">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow text-stone">You may also like</p>
                <h2 className="mt-4 font-heading text-[1.9rem] leading-tight">
                  More from {product.category.name}
                </h2>
              </div>
              <Link
                href={`/shop?category=${product.category.slug}`}
                className="link-underline inline-flex items-center gap-2 text-[0.64rem] tracking-[0.22em] uppercase"
              >
                View all
                <span aria-hidden>→</span>
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
              {related.map((item, index) => (
                <Reveal key={item.id} delay={index * 0.05}>
                  <ProductCard product={item} />
                </Reveal>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}

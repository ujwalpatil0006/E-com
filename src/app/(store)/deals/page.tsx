import type { Metadata } from "next";
import Link from "next/link";

import { EditorialImage } from "@/components/motion/editorial-image";
import { Reveal } from "@/components/motion/reveal";
import { FlashCountdown } from "@/components/store/flash-countdown";
import { ProductCard } from "@/components/store/product-card";
import { SectionHeading } from "@/components/store/section-heading";
import { formatCurrency, formatDate } from "@/lib/format";
import {
  getActiveFlashSale,
  getBundles,
  getDiscountedProducts,
  toProductCard,
} from "@/server/repositories/catalog";
import { getActiveCoupons } from "@/server/repositories/promotions";

export const metadata: Metadata = {
  title: "The private sale",
  description: "Flash edits, member coupons and bundle savings on VELORA.",
};

export default async function DealsPage() {
  const [flashSale, discounted, bundles, coupons] = await Promise.all([
    getActiveFlashSale(),
    getDiscountedProducts(8),
    getBundles(4),
    getActiveCoupons(),
  ]);

  const flashItems =
    flashSale?.items.map((item) => ({ ...item, product: toProductCard(item.product) })) ?? [];

  return (
    <div className="overflow-clip">
      {/* Sale masthead */}
      <section className="border-b border-ink/10">
        <div className="container-page py-14 lg:py-20">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[0.58rem] tracking-[0.22em] text-stone uppercase"
          >
            <Link href="/" className="transition-colors hover:text-ink">
              Home
            </Link>
            <span aria-hidden>/</span>
            <span className="text-ink">The private sale</span>
          </nav>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <div>
              <p className="eyebrow text-stone">
                {flashSale ? `Limited window — ${flashSale.discountPercent}% off` : "Limited window"}
              </p>
              <h1 className="display-lg mt-5 max-w-2xl">
                {flashSale ? flashSale.title : "The private sale"}
              </h1>
              <p className="mt-5 max-w-lg text-sm leading-relaxed text-stone">
                {flashSale?.description ??
                  "Member pricing, end-of-run pieces and pairs worth buying together. When the window closes, prices return to where they began."}
              </p>
            </div>

            {flashSale ? (
              <div className="flex flex-col gap-3 border-t border-ink/10 pt-6 lg:items-end lg:border-t-0 lg:pt-0">
                <FlashCountdown endsAt={flashSale.endsAt} />
                <p className="text-[0.6rem] tracking-[0.18em] text-stone uppercase">
                  Closes {formatDate(flashSale.endsAt)}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {flashItems.length ? (
        <section className="container-page py-16 lg:py-24">
          <Reveal>
            <SectionHeading
              eyebrow="The drop"
              title="Inside the window"
              description="Reduced for the length of the countdown only. Sizes are limited to what remains."
              href="/shop?sort=popular"
              linkLabel="All best sellers"
            />
          </Reveal>
          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
            {flashItems.map((item) => (
              <Reveal key={item.id}>
                <ProductCard product={item.product} priceOverride={item.salePrice} />
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {coupons.length ? (
        <section className="border-y border-ink/10 bg-sand/40">
          <div className="container-page py-16 lg:py-20">
            <Reveal>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="eyebrow text-stone">Apply at checkout</p>
                  <h2 className="display-md mt-4">Live codes</h2>
                </div>
                <p className="text-[0.62rem] tracking-[0.18em] text-stone uppercase">
                  One per order
                </p>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-x-10 gap-y-6 sm:grid-cols-2">
              {coupons.map((coupon, index) => (
                <Reveal key={coupon.id} delay={index * 0.05}>
                  <div className="flex items-start justify-between gap-6 border-t border-ink/15 pt-4">
                    <div>
                      <p className="font-mono text-sm tracking-[0.16em] text-ink">{coupon.code}</p>
                      <p className="mt-1.5 max-w-xs text-[0.78rem] leading-6 text-stone">
                        {coupon.description ?? "Valid on selected pieces."}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[0.62rem] tracking-[0.14em] text-ink uppercase">
                        {coupon.minOrderValue > 0
                          ? `Min ${formatCurrency(coupon.minOrderValue)}`
                          : "No minimum"}
                      </p>
                      <p className="mt-1 text-[0.58rem] tracking-[0.12em] text-stone uppercase">
                        Until {formatDate(coupon.expiresAt)}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {discounted.length ? (
        <section className="container-page py-16 lg:py-24">
          <Reveal>
            <SectionHeading
              eyebrow="Price drops"
              title="Marked down"
              description="Best sellers at their lowest of the season."
              href="/shop"
              linkLabel="Shop everything"
            />
          </Reveal>
          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
            {discounted.map((product) => (
              <Reveal key={product.id}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {bundles.length ? (
        <section className="border-t border-ink/10">
          <div className="container-page py-16 lg:py-24">
            <Reveal>
              <SectionHeading
                eyebrow="Styled together"
                title="Buy the look"
                description="Pieces the house pairs by instinct — priced as a set."
              />
            </Reveal>

            <div className="mt-12 grid gap-8 lg:grid-cols-2 lg:gap-10">
              {bundles.map((bundle, index) => {
                const paired = bundle.bundledProduct;
                const pairedPrice = paired.variants.length
                  ? Math.min(...paired.variants.map((variant) => variant.price))
                  : paired.basePrice;
                const total = Math.round(
                  (bundle.product.basePrice + pairedPrice) * (1 - bundle.discountPercent / 100),
                );

                return (
                  <Reveal key={bundle.id} delay={index * 0.05}>
                    <Link
                      href={`/product/${bundle.product.slug}`}
                      className="group grid gap-5 border-t border-ink/15 pt-6 sm:grid-cols-[1.1fr_1fr]"
                    >
                      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
                        <EditorialImage
                          src={bundle.product.images[0]?.url ?? paired.images[0]?.url ?? ""}
                          alt={bundle.product.name}
                          sizes="(max-width: 640px) 100vw, 28vw"
                          className="h-full w-full"
                          parallax={false}
                          reveal={false}
                          imageClassName="group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="flex flex-col justify-between">
                        <div>
                          <p className="text-[0.56rem] tracking-[0.24em] text-stone uppercase">
                            Save {bundle.discountPercent}%
                          </p>
                          <h3 className="mt-2 font-heading text-xl leading-tight sm:text-2xl">
                            {bundle.name}
                          </h3>
                          <p className="mt-2 text-xs leading-relaxed text-stone">
                            {bundle.product.name} with {paired.name}
                          </p>
                        </div>
                        <div className="mt-6">
                          <div className="flex items-baseline gap-2">
                            <span className="text-sm tabular-nums">{formatCurrency(total)}</span>
                            <span className="text-[0.68rem] tabular-nums text-stone line-through">
                              {formatCurrency(bundle.product.basePrice + pairedPrice)}
                            </span>
                          </div>
                          <span className="link-underline mt-3 inline-flex text-[0.6rem] tracking-[0.22em] uppercase">
                            Shop the set
                          </span>
                        </div>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* Closing invitation */}
      <section className="bg-ink text-ivory">
        <div className="container-page grid items-center gap-10 py-14 lg:grid-cols-[1.3fr_1fr] lg:py-20">
          <div>
            <p className="eyebrow text-ivory/60">VELORA Circle</p>
            <h2 className="display-md mt-4 max-w-lg">
              Members see the sale <em className="font-normal italic">first.</em>
            </h2>
          </div>
          <div className="flex flex-col items-start gap-4 lg:items-end">
            <Link
              href="/register"
              className="inline-flex h-11 items-center justify-center bg-ivory px-7 text-[0.62rem] tracking-[0.24em] text-ink uppercase transition-colors hover:bg-sand"
            >
              Join the house
            </Link>
            <p className="max-w-xs text-[0.7rem] leading-relaxed text-ivory/60 lg:text-right">
              Early access, private previews and priority on every limited run.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock3, Sparkles, Tag, Zap } from "lucide-react";

import { FlashCountdown } from "@/components/store/flash-countdown";
import { ProductCard } from "@/components/store/product-card";
import { SectionHeading } from "@/components/store/section-heading";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/format";
import {
  getActiveFlashSale,
  getBundles,
  getDiscountedProducts,
  toProductCard,
} from "@/server/repositories/catalog";
import { getActiveCoupons } from "@/server/repositories/promotions";

export const metadata: Metadata = {
  title: "Deals",
  description: "Flash sales, member coupons and bundle savings on VELORA.",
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
    <div>
      <section className="relative overflow-hidden bg-ink text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-80"
          style={{
            background:
              "radial-gradient(circle at 12% 18%, rgba(102,88,245,0.5), transparent 40%), radial-gradient(circle at 86% 82%, rgba(82,214,216,0.3), transparent 44%)",
          }}
        />
        <div className="relative mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[0.66rem] font-medium tracking-[0.16em] text-white/75 uppercase">
            <Zap className="size-3.5 text-cyan-brand" />
            Limited time
          </div>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <h1 className="font-heading text-4xl leading-[1.02] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                {flashSale ? flashSale.title : "The deal edit"}
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/60 sm:text-base">
                {flashSale?.description ??
                  "Member pricing, end-of-run pieces and bundles worth waiting for."}
              </p>
            </div>
            {flashSale ? (
              <div className="flex flex-col gap-3 lg:items-end">
                <FlashCountdown endsAt={flashSale.endsAt} />
                <p className="flex items-center gap-1.5 text-[0.68rem] text-white/50">
                  <Clock3 className="size-3.5" />
                  Ends {formatDate(flashSale.endsAt)} · {flashSale.discountPercent}% off selected
                  pieces
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {flashItems.length ? (
        <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10">
          <SectionHeading
            eyebrow="The drop"
            title="Flash sale"
            description="Discounted for a short window only. Prices return to normal when the timer ends."
          />
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {flashItems.map((item) => (
              <div key={item.id} className="relative">
                <span className="absolute -top-2 left-2 z-10 rounded-full bg-primary px-2.5 py-1 text-[0.6rem] font-semibold text-white shadow-sm">
                  −{flashSale?.discountPercent}% flash
                </span>
                <ProductCard
                  product={item.product}
                  priceOverride={item.salePrice}
                  className="rounded-xl border border-border/60 bg-white p-2"
                />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {coupons.length ? (
        <section className="border-y border-border bg-white">
          <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[0.65rem] tracking-[0.22em] text-primary uppercase">
                  Stack the savings
                </p>
                <h2 className="mt-1.5 font-heading text-2xl font-semibold text-ink">
                  Live coupons
                </h2>
              </div>
              <p className="text-xs text-muted-foreground">Apply at checkout</p>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {coupons.map((coupon) => (
                <div
                  key={coupon.id}
                  className="relative overflow-hidden rounded-xl border border-dashed border-primary/35 bg-primary/[0.03] p-4"
                >
                  <div className="flex items-center justify-between">
                    <Tag className="size-4 text-primary" />
                    <span className="text-[0.6rem] text-muted-foreground">
                      Min {formatCurrency(coupon.minOrderValue)}
                    </span>
                  </div>
                  <p className="mt-3 font-mono text-sm font-semibold tracking-wide text-ink">
                    {coupon.code}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{coupon.description}</p>
                  <p className="mt-2 text-[0.62rem] text-muted-foreground">
                    Expires {formatDate(coupon.expiresAt)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {discounted.length ? (
        <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10">
          <SectionHeading
            eyebrow="Price drops"
            title="Marked down"
            description="Best sellers at their lowest price this season."
            href="/shop"
          />
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {discounted.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      {bundles.length ? (
        <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-10">
          <SectionHeading
            eyebrow="Better together"
            title="Bundle and save"
            description="Curated pairings with 12% off when you buy the set."
          />
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {bundles.map((bundle) => {
              const bundledPrice = bundle.bundledProduct.variants.length
                ? Math.min(...bundle.bundledProduct.variants.map((variant) => variant.price))
                : bundle.bundledProduct.basePrice;
              const total = Math.round(
                (bundle.product.basePrice + bundledPrice) * (1 - bundle.discountPercent / 100),
              );
              return (
                <Link
                  key={bundle.id}
                  href={`/product/${bundle.product.slug}`}
                  className="group rounded-xl border border-border bg-white p-3 transition-colors hover:border-primary/40"
                >
                  <div className="flex gap-2">
                    {[bundle.product, bundle.bundledProduct].map((product) => (
                      <div
                        key={product.id}
                        className="relative aspect-[4/5] w-1/2 overflow-hidden rounded-lg bg-muted"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={product.images[0]?.url ?? ""}
                          alt={product.name}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm font-medium text-ink">{bundle.name}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="text-sm font-semibold text-ink">{formatCurrency(total)}</span>
                    <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[0.6rem] font-semibold text-primary">
                      −{bundle.discountPercent}%
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-ink px-6 py-8 text-white sm:px-8">
          <div>
            <p className="flex items-center gap-1.5 text-[0.65rem] tracking-[0.2em] text-cyan-brand uppercase">
              <Sparkles className="size-3.5" />
              Members save more
            </p>
            <h2 className="mt-2 font-heading text-2xl font-semibold">
              Join VELORA for early access to every drop.
            </h2>
          </div>
          <Button
            className="h-10 gap-2 bg-white px-5 text-sm font-semibold text-ink hover:bg-white/90"
            render={
              <Link href="/register">
                Create account
                <ArrowRight className="size-4" />
              </Link>
            }
          />
        </div>
      </section>
    </div>
  );
}

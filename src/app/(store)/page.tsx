import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bot, Sparkles, Star } from "lucide-react";

import { FlashCountdown } from "@/components/store/flash-countdown";
import { ProductCard } from "@/components/store/product-card";
import { SectionHeading } from "@/components/store/section-heading";
import { Button } from "@/components/ui/button";
import { formatCompact, formatCurrency } from "@/lib/format";
import {
  getActiveFlashSale,
  getBundles,
  getCategories,
  getFeaturedProducts,
  getNewArrivals,
  getTrendingProducts,
  toProductCard,
} from "@/server/repositories/catalog";

const brands = ["Aether", "NOVA Studio", "Lumen", "Kinetik", "Terra", "Atelier 9"];

export default async function HomePage() {
  const [featured, trending, newArrivals, flashSale, bundles, categories] = await Promise.all([
    getFeaturedProducts(8),
    getTrendingProducts(4),
    getNewArrivals(4),
    getActiveFlashSale(),
    getBundles(2),
    getCategories(),
  ]);

  const heroMain = featured[0] ?? trending[0];
  const heroSecondary = featured[1] ?? trending[1] ?? heroMain;
  const heroTertiary = featured[2] ?? trending[2] ?? heroMain;
  const flashProducts =
    flashSale?.items.slice(0, 4).map((item) => ({ ...item, product: toProductCard(item.product) })) ?? [];

  return (
    <div>
      <section className="relative overflow-hidden bg-ink text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 78% 18%, rgba(102,88,245,0.42), transparent 38%), radial-gradient(circle at 8% 88%, rgba(82,214,216,0.22), transparent 42%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.13]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.45) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.45) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage: "radial-gradient(circle at 60% 40%, black, transparent 75%)",
          }}
        />

        <div className="relative mx-auto grid max-w-[1440px] gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:px-10 lg:py-20">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[0.68rem] font-medium tracking-[0.14em] text-white/75 uppercase backdrop-blur">
              <Sparkles className="size-3.5 text-cyan-brand" />
              The new standard of shopping
            </div>

            <h1 className="mt-7 font-heading text-[2.9rem] leading-[0.98] font-semibold tracking-[-0.03em] sm:text-6xl lg:text-[4.9rem]">
              Wear the
              <br />
              <span className="bg-gradient-to-r from-[#8B7CFF] via-[#B79BFF] to-[#52D6D8] bg-clip-text text-transparent">
                future.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-white/65 sm:text-lg">
              A curated marketplace for considered design and intelligent technology. Fewer,
              better things — chosen by people, sharpened by AI.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button
                className="h-11 gap-2 bg-white px-6 text-sm font-semibold text-ink hover:bg-white/90"
                render={
                  <Link href="/shop?sort=newest">
                    Shop the new edit
                    <ArrowRight className="size-4" />
                  </Link>
                }
              />
              <Button
                variant="outline"
                className="h-11 gap-2 border-white/20 bg-white/5 px-6 text-sm text-white hover:bg-white/10 hover:text-white"
                render={
                  <Link href="/deals">
                    <Sparkles className="size-4 text-cyan-brand" />
                    Explore flash deals
                  </Link>
                }
              />
            </div>

            <div className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <Stat value="20+" label="Curated labels" />
              <Stat value="12k+" label="Happy members" />
              <Stat value="4.8" label="Average rating" />
            </div>
          </div>

          <div className="relative">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="relative col-span-2 aspect-[16/11] overflow-hidden rounded-2xl border border-white/10">
                <Image
                  src={heroMain?.image ?? ""}
                  alt={heroMain?.name ?? "VELORA edit"}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent" />
                {heroMain ? (
                  <Link
                    href={`/product/${heroMain.slug}`}
                    className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-3 rounded-xl border border-white/20 bg-ink/70 px-3.5 py-3 backdrop-blur-md transition-colors hover:bg-ink/85"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[0.62rem] font-medium tracking-[0.14em] text-white/55 uppercase">
                        {heroMain.brand}
                      </p>
                      <p className="truncate text-sm font-medium">{heroMain.name}</p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold">
                      {formatCurrency(heroMain.price)}
                    </span>
                  </Link>
                ) : null}
              </div>

              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10">
                <Image
                  src={heroSecondary?.hoverImage ?? heroSecondary?.image ?? ""}
                  alt={heroSecondary?.name ?? "VELORA detail"}
                  fill
                  sizes="(max-width: 1024px) 50vw, 24vw"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10">
                <Image
                  src={heroTertiary?.image ?? ""}
                  alt={heroTertiary?.name ?? "VELORA detail"}
                  fill
                  sizes="(max-width: 1024px) 50vw, 24vw"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="absolute -top-3 -left-3 hidden items-center gap-2 rounded-xl border border-white/15 bg-ink/80 px-3 py-2 text-xs backdrop-blur-md sm:flex">
              <span className="grid size-7 place-items-center rounded-lg bg-cyan-brand/15">
                <Bot className="size-3.5 text-cyan-brand" />
              </span>
              <span>
                <span className="block font-medium text-white">AI stylist online</span>
                <span className="block text-[0.62rem] text-white/50">Find your next piece</span>
              </span>
            </div>

            <div className="absolute -right-2 -bottom-3 flex items-center gap-1.5 rounded-xl border border-white/15 bg-white px-3 py-2 text-ink shadow-xl sm:-right-4">
              <Star className="size-4 fill-amber-400 text-amber-400" />
              <span className="text-sm font-semibold">4.8</span>
              <span className="text-[0.62rem] text-muted-foreground">from 12,400 reviews</span>
            </div>
          </div>
        </div>

        <div className="relative border-t border-white/10">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-4 sm:px-6 lg:px-10">
            <span className="font-mono text-[0.6rem] tracking-[0.2em] text-white/35 uppercase">
              In the studio
            </span>
            {brands.map((brand) => (
              <span
                key={brand}
                className="font-heading text-xs font-medium tracking-[0.16em] text-white/55 uppercase"
              >
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <SectionHeading
          eyebrow="The worlds"
          title="Shop by category"
          description="Four distinct worlds, one exacting standard. Every piece is reviewed for design, materials and longevity."
          href="/shop"
          linkLabel="Browse everything"
        />

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-6">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              href={`/shop?category=${category.slug}`}
              className={`group relative aspect-[4/5] overflow-hidden rounded-xl ${
                index === 0 ? "col-span-2 lg:col-span-2" : ""
              }`}
            >
              <Image
                src={category.image ?? ""}
                alt={category.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
              <div className="absolute right-3 bottom-3 left-3 flex items-end justify-between gap-2 text-white">
                <div>
                  <p className="font-heading text-lg font-medium">{category.name}</p>
                  <p className="text-[0.65rem] text-white/60">
                    {formatCompact(category._count.products)} pieces
                  </p>
                </div>
                <span className="grid size-7 place-items-center rounded-full bg-white/15 backdrop-blur transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="size-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {flashSale && flashProducts.length ? (
        <section className="border-y border-ink/10 bg-ink py-14 text-white lg:py-16">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <div className="flex items-center gap-2 text-[0.68rem] font-medium tracking-[0.2em] text-cyan-brand uppercase">
                  <span className="grid size-5 place-items-center rounded-full bg-cyan-brand/15">
                    <Sparkles className="size-3" />
                  </span>
                  Live now · {flashSale.discountPercent}% off
                </div>
                <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
                  {flashSale.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-white/60">
                  {flashSale.description}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <FlashCountdown endsAt={flashSale.endsAt} />
                <Button
                  className="h-10 gap-2 bg-white px-5 text-sm font-semibold text-ink hover:bg-white/90"
                  render={
                    <Link href="/deals">
                      Shop the drop
                      <ArrowRight className="size-4" />
                    </Link>
                  }
                />
              </div>
            </div>

            <div className="mt-9 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {flashProducts.map((item) => (
                <div key={item.id} className="rounded-2xl bg-white p-2">
                  <ProductCard product={item.product} priceOverride={item.salePrice} />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <SectionHeading
          eyebrow="The edit"
          title="Featured this week"
          description="Standout pieces our team is wearing right now, from technical outerwear to sculptural accessories."
          href="/shop?sort=popular"
        />
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {featured.map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index < 4} />
          ))}
        </div>
      </section>

      {bundles.length ? (
        <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-10 lg:pb-20">
          <SectionHeading
            eyebrow="Better together"
            title="Complete the look"
            description="Curated pairings at a better price. Buy the set, save 12%."
            href="/shop"
            linkLabel="Build your edit"
          />
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {bundles.map((bundle) => {
              const pair = [bundle.product, bundle.bundledProduct];
              return (
                <div
                  key={bundle.id}
                  className="group relative overflow-hidden rounded-2xl border border-border bg-white"
                >
                  <div className="flex">
                    {pair.map((product) => (
                      <div key={product.id} className="relative aspect-[4/5] w-1/2">
                        <Image
                          src={product.images[0]?.url ?? ""}
                          alt={product.name}
                          fill
                          sizes="(max-width: 1024px) 50vw, 25vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent p-4 pt-16 text-white">
                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <p className="text-[0.62rem] font-medium tracking-[0.16em] text-white/65 uppercase">
                          Save {bundle.discountPercent}%
                        </p>
                        <p className="mt-1 font-heading text-lg font-medium">{bundle.name}</p>
                        <p className="mt-0.5 text-xs text-white/60">
                          {formatCurrency(
                            Math.round(
                              (bundle.product.basePrice + bundle.bundledProduct.basePrice) *
                                (1 - bundle.discountPercent / 100),
                            ),
                          )}{" "}
                          for both
                        </p>
                      </div>
                      <Button
                        size="sm"
                        className="h-8 shrink-0 gap-1 bg-white text-ink hover:bg-white/90"
                        render={
                          <Link href={`/product/${bundle.product.slug}`}>
                            Shop set
                            <ArrowRight className="size-3.5" />
                          </Link>
                        }
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="border-y border-border bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
          <SectionHeading
            eyebrow="Moving fast"
            title="Trending now"
            description="What the VELORA community is buying, saving and talking about."
            href="/shop?sort=popular"
          />
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            {trending.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <SectionHeading
          eyebrow="Just landed"
          title="New arrivals"
          description="Fresh from the studio. Limited runs, considered details."
          href="/shop?sort=newest"
        />
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-10 lg:pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-14 text-center text-white sm:px-12 lg:py-20">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-80"
            style={{
              background:
                "radial-gradient(circle at 20% 20%, rgba(102,88,245,0.45), transparent 40%), radial-gradient(circle at 85% 80%, rgba(82,214,216,0.28), transparent 42%)",
            }}
          />
          <div className="relative mx-auto max-w-2xl">
            <p className="font-mono text-[0.68rem] tracking-[0.26em] text-cyan-brand uppercase">
              The list
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight sm:text-5xl">
              Early access looks good on you.
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-white/60 sm:text-base">
              Create a VELORA account for members pricing, wishlist sync, reward points and first
              access to every drop.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button
                className="h-11 gap-2 bg-white px-6 text-sm font-semibold text-ink hover:bg-white/90"
                render={
                  <Link href="/register">
                    Create your account
                    <ArrowRight className="size-4" />
                  </Link>
                }
              />
              <Button
                variant="outline"
                className="h-11 border-white/20 bg-transparent px-6 text-sm text-white hover:bg-white/10 hover:text-white"
                render={<Link href="/shop">Keep browsing</Link>}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-heading text-2xl font-semibold text-white sm:text-3xl">{value}</p>
      <p className="mt-1 text-[0.65rem] tracking-[0.1em] text-white/45 uppercase">{label}</p>
    </div>
  );
}

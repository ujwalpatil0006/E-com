import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { EditorialImage } from "@/components/motion/editorial-image";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { journalEntries } from "@/config/journal";
import { FlashCountdown } from "@/components/store/flash-countdown";
import { HeroCampaign } from "@/components/store/home/hero-campaign";
import { Lookbook, type LookbookLook } from "@/components/store/home/lookbook";
import { NewsletterSignup } from "@/components/store/newsletter-signup";
import { ProductCard } from "@/components/store/product-card";
import { RatingStars } from "@/components/store/rating-stars";
import { SectionHeading } from "@/components/store/section-heading";
import { formatDate, formatCurrency } from "@/lib/format";
import {
  getActiveFlashSale,
  getBundles,
  getCategories,
  getFeaturedProducts,
  getNewArrivals,
  getProductsBySlugs,
  getStorefrontReviews,
  getTrendingProducts,
  toProductCard,
} from "@/server/repositories/catalog";

const houses = ["Aether", "NOVA Studio", "Lumen", "Kinetik", "Terra", "Atelier 9"];

const LOOK_SLUGS = [
  "nova-sculpt-blazer",
  "nova-silk-slip-dress",
  "kinetik-tempo-training-set",
  "aether-cloud-knit-cardigan",
  "kinetik-aero-runner",
];

export default async function HomePage() {
  const [
    featured,
    trending,
    newArrivals,
    flashSale,
    bundles,
    categories,
    lookProducts,
    clientNotes,
  ] = await Promise.all([
    getFeaturedProducts(8),
    getTrendingProducts(4),
    getNewArrivals(4),
    getActiveFlashSale(),
    getBundles(2),
    getCategories(),
    getProductsBySlugs(LOOK_SLUGS),
    getStorefrontReviews(3),
  ]);

  const lookProduct = (slug: string) =>
    lookProducts.find((product) => product.slug === slug);

  const looks = (
    [
      {
        id: "look-01",
        label: "Look 01 — The tailoring",
        caption: "Wool-linen suiting, cut wide and worn soft.",
        slug: "nova-sculpt-blazer",
        alt: "A model wearing the sculpted wool blazer",
        hotspots: [{ x: 50, y: 36, label: "The blazer", slug: "nova-sculpt-blazer" }],
      },
      {
        id: "look-02",
        label: "Look 02 — The slip",
        caption: "Bias-cut silk, finished with nothing at all.",
        slug: "nova-silk-slip-dress",
        alt: "A model wearing the silk slip dress",
        hotspots: [{ x: 50, y: 46, label: "The dress", slug: "nova-silk-slip-dress" }],
      },
      {
        id: "look-03",
        label: "Look 03 — The utility",
        caption: "Cotton ripstop, tailored enough for the city.",
        slug: "kinetik-tempo-training-set",
        alt: "A model wearing the tempo training set",
        hotspots: [
          { x: 50, y: 36, label: "The set", slug: "kinetik-tempo-training-set" },
          { x: 55, y: 88, label: "The runner", slug: "kinetik-aero-runner" },
        ],
      },
      {
        id: "look-04",
        label: "Look 04 — The knit",
        caption: "Hand-finished cable knit in undyed wool.",
        slug: "aether-cloud-knit-cardigan",
        alt: "A model wearing the cloud knit cardigan",
        hotspots: [
          { x: 50, y: 58, label: "The cardigan", slug: "aether-cloud-knit-cardigan" },
        ],
      },
    ] satisfies (Omit<LookbookLook, "image" | "hotspots"> & {
      slug: string;
      hotspots: { x: number; y: number; label: string; slug: string }[];
    })[]
  )
    .map((look) => {
      const frame = lookProduct(look.slug);
      if (!frame) return null;

      const hotspots = look.hotspots.flatMap((hotspot) => {
        const product = lookProduct(hotspot.slug);
        return product
          ? [{ x: hotspot.x, y: hotspot.y, label: hotspot.label, product }]
          : [];
      });

      if (!hotspots.length) return null;

      return {
        id: look.id,
        label: look.label,
        caption: look.caption,
        alt: look.alt,
        image: frame.image,
        hotspots,
      } satisfies LookbookLook;
    })
    .filter((look): look is LookbookLook => look !== null);

  const bySlug = new Map(categories.map((category) => [category.slug, category]));
  const men = bySlug.get("men");
  const accessories = bySlug.get("accessories");
  const footwear = bySlug.get("footwear");

  const heroImage = "/images/editorial/hero.jpg";
  const collectionImage = men?.image ?? categories[1]?.image ?? heroImage;
  const storyImage = featured[2]?.hoverImage ?? featured[2]?.image ?? heroImage;
  const campaignImage = footwear?.image ?? categories[2]?.image ?? heroImage;

  const edit = featured.slice(0, 4);
  const flashProducts =
    flashSale?.items
      .slice(0, 4)
      .map((item) => ({ ...item, product: toProductCard(item.product) })) ?? [];

  return (
    <div className="overflow-clip">
      <HeroCampaign
        image={heroImage}
        headline={["The art of", "being different"]}
        subtitle="Considered silhouettes, cut for movement and finished by hand. Photographed on the edge of the city at first light."
        primary={{ label: "Explore the collection", href: "/shop?sort=newest" }}
        secondary={{ label: "The house of VELORA", href: "/about" }}
        quickLinks={[
          { label: "Women", href: "/shop?category=women" },
          { label: "Men", href: "/shop?category=men" },
          { label: "Accessories", href: "/shop?category=accessories" },
          { label: "The sale", href: "/deals" },
        ]}
      />

      {/* Houses strip */}
      <div className="border-ink/10 bg-ivory border-b">
        <div className="mask-fade-x relative flex overflow-hidden py-5">
          <div className="animate-marquee flex min-w-max items-center gap-14 pr-14">
            {[...houses, ...houses].map((house, index) => (
              <span
                key={`${house}-${index}`}
                className="text-stone text-[0.62rem] tracking-[0.32em] whitespace-nowrap uppercase"
              >
                {house}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* The collection */}
      <section className="container-page py-20 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <Link href={`/shop?category=${men?.slug ?? "men"}`} className="group block">
              <EditorialImage
                src={collectionImage}
                alt={men?.name ?? "The new collection"}
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="aspect-[4/5] w-full lg:aspect-[5/6]"
                imageClassName="group-hover:scale-[1.03]"
              />
              <div className="mt-4 flex items-center justify-between">
                <p className="text-stone text-[0.6rem] tracking-[0.26em] uppercase">
                  Look 01 — {men?.name ?? "Collection"}
                </p>
                <span className="text-[0.6rem] tracking-[0.26em] uppercase">View →</span>
              </div>
            </Link>
          </div>

          <div className="flex flex-col justify-between lg:col-span-5 lg:pl-6">
            <div>
              <p className="eyebrow text-stone flex items-center gap-3">
                <span aria-hidden className="bg-ink/25 h-px w-8" />
                The collection
              </p>
              <SplitText
                as="h2"
                text="Quietly bold, precisely cut."
                className="display-lg mt-6 max-w-md"
                stagger={0.06}
              />
              <Reveal delay={0.15}>
                <p className="text-stone mt-6 max-w-sm text-sm leading-relaxed">
                  Wool that falls rather than clings. Leather softened by hand. Every
                  piece is produced in small runs with the ateliers who have dressed the
                  house since its first season.
                </p>
                <Link
                  href={`/shop?category=${men?.slug ?? "men"}`}
                  className="link-underline mt-8 inline-flex items-center gap-2 text-[0.66rem] tracking-[0.24em] uppercase"
                >
                  Discover the collection
                  <span aria-hidden>→</span>
                </Link>
              </Reveal>
            </div>

            <Reveal delay={0.2} className="mt-12 lg:mt-16 lg:pl-16">
              <Link
                href={`/shop?category=${accessories?.slug ?? "accessories"}`}
                className="group block"
              >
                <EditorialImage
                  src={accessories?.image ?? collectionImage}
                  alt={accessories?.name ?? "Accessories"}
                  sizes="(max-width: 1024px) 100vw, 30vw"
                  className="aspect-[4/5] w-full"
                  imageClassName="group-hover:scale-[1.03]"
                />
                <p className="text-stone mt-3 text-[0.6rem] tracking-[0.26em] uppercase">
                  {accessories?.name ?? "Accessories"} — finishing gestures
                </p>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* The edit */}
      <section className="container-page pb-20 lg:pb-28">
        <Reveal>
          <SectionHeading
            eyebrow="Selected by the house"
            title="The edit"
            href="/shop?sort=popular"
            linkLabel="All pieces"
          />
        </Reveal>
        <Stagger className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
          {edit.map((product, index) => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} priority={index < 2} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Campaign break */}
      <section className="relative">
        <div className="bg-ink text-ivory relative h-[78svh] min-h-[520px] w-full overflow-hidden">
          <EditorialImage
            src={campaignImage}
            alt="The campaign"
            sizes="100vw"
            className="absolute inset-0 h-full w-full"
            imageClassName="opacity-80"
          />
          <div className="from-ink/75 via-ink/25 absolute inset-0 bg-gradient-to-r to-transparent" />
          <div className="container-page relative flex h-full flex-col justify-center">
            <Reveal>
              <p className="eyebrow-lg text-ivory/70">Campaign 02 — In motion</p>
            </Reveal>
            <h2 className="display-xl mt-6 max-w-2xl">
              Form follows
              <br />
              <em className="font-normal italic">feeling.</em>
            </h2>
            <Reveal delay={0.2}>
              <p className="text-ivory/75 mt-6 max-w-sm text-sm leading-relaxed">
                Shot on 35mm between the studio and the street. A study of how clothes
                move when nobody is watching.
              </p>
              <Link
                href={`/shop?category=${footwear?.slug ?? "footwear"}`}
                className="link-underline text-ivory mt-8 inline-flex items-center gap-2 text-[0.66rem] tracking-[0.24em] uppercase"
              >
                See the campaign pieces
                <span aria-hidden>→</span>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* The lookbook */}
      {looks.length ? (
        <section className="border-ink/10 bg-sand/30 border-y">
          <div className="container-page py-20 lg:py-28">
            <Reveal>
              <SectionHeading
                eyebrow="Campaign 02 — the looks, annotated"
                title="Tap the piece"
                description="Four frames from the latest campaign. Every garment is shoppable — open a marker to see the piece, then take it to its page."
                href="/shop?sort=newest"
                linkLabel="Shop all pieces"
              />
            </Reveal>
            <Lookbook looks={looks} />
          </div>
        </section>
      ) : null}

      {/* New arrivals */}
      <section className="container-page py-20 lg:py-28">
        <Reveal>
          <SectionHeading
            eyebrow="Just arrived"
            title="New this week"
            href="/shop?sort=newest"
            linkLabel="Shop new in"
          />
        </Reveal>
        <Stagger className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
          {newArrivals.map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Best sellers */}
      <section className="border-ink/10 bg-sand/40 border-y">
        <div className="container-page py-20 lg:py-28">
          <Reveal>
            <SectionHeading
              eyebrow="Most wanted"
              title="The pieces everyone asks for"
              href="/shop?sort=popular"
              linkLabel="Best sellers"
            />
          </Reveal>
          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
            {trending.map((product, index) => (
              <Reveal key={product.id} delay={index * 0.06}>
                <div className="relative">
                  <span
                    aria-hidden
                    className="font-heading text-ink/12 pointer-events-none absolute -top-6 -left-1 z-0 text-[3.4rem] leading-none select-none"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="relative z-10">
                    <ProductCard product={product} />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Spotlight on two worlds */}
      <section className="container-page py-20 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          {[footwear, accessories].filter(Boolean).map((category, index) => (
            <Reveal key={category!.id} delay={index * 0.08}>
              <Link
                href={`/shop?category=${category!.slug}`}
                className="group relative block overflow-hidden"
              >
                <EditorialImage
                  src={category!.image ?? heroImage}
                  alt={category!.name}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="aspect-[4/5] w-full lg:aspect-[5/4]"
                  imageClassName="group-hover:scale-[1.03]"
                />
                <div className="from-ink/60 absolute inset-0 bg-gradient-to-t via-transparent to-transparent" />
                <div className="text-ivory absolute inset-x-0 bottom-0 flex items-end justify-between p-6 lg:p-8">
                  <div>
                    <p className="text-[0.58rem] tracking-[0.26em] uppercase">
                      {category!._count.products} pieces
                    </p>
                    <h3 className="font-heading mt-2 text-3xl leading-none lg:text-4xl">
                      {category!.name}
                    </h3>
                  </div>
                  <span className="text-[0.6rem] tracking-[0.24em] uppercase">
                    Explore →
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Client notes */}
      <section className="border-ink/10 bg-sand/30 border-t">
        <div className="container-page py-20 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
            <Reveal>
              <p className="eyebrow text-stone flex items-center gap-3">
                <span aria-hidden className="bg-ink/25 h-px w-8" />
                Client notes
              </p>
              <h2 className="display-md mt-6">Worn, and worn again.</h2>
              <p className="text-stone mt-4 max-w-sm text-sm leading-relaxed">
                Notes published from verified owners, in their own words. Nothing on this
                page is written by the house.
              </p>
              <Link
                href="/shop?sort=rating"
                className="link-underline mt-8 inline-flex items-center gap-2 text-[0.66rem] tracking-[0.24em] uppercase"
              >
                Shop the most loved
                <span aria-hidden>→</span>
              </Link>
            </Reveal>

            {clientNotes.length ? (
              <div className="grid gap-x-8 gap-y-10 sm:grid-cols-3">
                {clientNotes.map((note, index) => (
                  <Reveal key={note.id} delay={index * 0.06}>
                    <figure className="border-ink/20 flex h-full flex-col border-t pt-5">
                      <RatingStars rating={note.rating} size="xs" />
                      {note.title ? (
                        <p className="font-heading mt-4 text-lg leading-snug">
                          {note.title}
                        </p>
                      ) : null}
                      <blockquote className="text-stone mt-3 line-clamp-6 text-[0.82rem] leading-7">
                        “{note.comment}”
                      </blockquote>
                      <figcaption className="mt-auto pt-5 text-[0.58rem] tracking-[0.18em] uppercase">
                        <span className="text-ink">{note.author}</span>
                        <span className="text-stone mt-1 block">
                          <Link
                            href={`/product/${note.product.slug}`}
                            className="link-underline text-stone"
                          >
                            {note.product.name}
                          </Link>
                        </span>
                      </figcaption>
                    </figure>
                  </Reveal>
                ))}
              </div>
            ) : (
              <Reveal delay={0.1}>
                <p className="border-ink/20 text-stone border-t pt-5 text-sm leading-7">
                  Reviews open once a piece has been delivered — we publish them exactly
                  as they are written.
                </p>
              </Reveal>
            )}
          </div>

          <div className="border-ink/10 mt-16 border-t pt-10 lg:mt-20">
            <div className="flex items-end justify-between gap-4">
              <p className="eyebrow text-stone">Campaign 03 — On the street</p>
              <Link
                href="/journal"
                className="link-underline hidden text-[0.6rem] tracking-[0.2em] uppercase sm:inline-flex"
              >
                Read the story
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-5 lg:gap-3">
              {[...trending, ...edit]
                // A piece can be both trending and in the edit; keep one frame per product.
                .filter(
                  (product, index, list) =>
                    list.findIndex((entry) => entry.id === product.id) === index,
                )
                .slice(0, 5)
                .map((product, index) => (
                  <Reveal key={`${product.id}-gallery`} delay={index * 0.04}>
                    <Link
                      href={`/product/${product.slug}`}
                      aria-label={product.name}
                      className="group bg-muted relative block aspect-[3/4] overflow-hidden"
                    >
                      <EditorialImage
                        src={index % 2 === 0 ? product.image : product.hoverImage}
                        alt={product.name}
                        sizes="(max-width: 640px) 50vw, 20vw"
                        className="h-full w-full"
                        parallax={false}
                        reveal={false}
                        imageClassName="group-hover:scale-[1.05]"
                      />
                    </Link>
                  </Reveal>
                ))}
            </div>
          </div>
        </div>
      </section>

      {/* The house */}
      <section className="border-ink/10 border-t">
        <div className="grid lg:grid-cols-2">
          <div className="bg-muted relative min-h-[420px] overflow-hidden lg:min-h-[640px]">
            <EditorialImage
              src={storyImage}
              alt="Inside the VELORA atelier"
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="absolute inset-0 h-full w-full"
            />
          </div>
          <div className="bg-ivory flex items-center">
            <div className="container-editorial max-w-xl py-16 lg:ml-0 lg:py-24">
              <p className="eyebrow text-stone flex items-center gap-3">
                <span aria-hidden className="bg-ink/25 h-px w-8" />
                Our story
              </p>
              <SplitText
                as="h2"
                text="Made slowly, worn for years."
                className="display-md mt-6"
              />
              <Reveal delay={0.1}>
                <p className="text-stone mt-6 text-sm leading-7">
                  VELORA began with a single coat and a stubborn idea: that clothing
                  should be quieter than the person wearing it. Two decades later we still
                  produce in small runs, still work with the same family ateliers, and
                  still believe the best piece is the one you keep.
                </p>
                <Link
                  href="/about"
                  className="link-underline mt-8 inline-flex items-center gap-2 text-[0.66rem] tracking-[0.24em] uppercase"
                >
                  Inside the house
                  <ArrowRight className="size-3.5 stroke-[1.4]" />
                </Link>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Private sale */}
      {flashSale && flashProducts.length ? (
        <section className="bg-ink text-ivory py-16 lg:py-20">
          <div className="container-page">
            <div className="border-ivory/15 flex flex-col gap-8 border-b pb-10 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="eyebrow text-ivory/60 flex items-center gap-3">
                  <span aria-hidden className="bg-ivory/30 h-px w-8" />
                  Private sale — {flashSale.discountPercent}% off
                </p>
                <h2 className="display-md mt-5 max-w-lg">{flashSale.title}</h2>
                <p className="text-ivory/60 mt-3 max-w-md text-sm leading-relaxed">
                  {flashSale.description}
                </p>
              </div>
              <div className="flex items-center gap-6">
                <FlashCountdown endsAt={flashSale.endsAt} />
                <Link
                  href="/deals"
                  className="border-ivory/40 hover:bg-ivory hover:text-ink inline-flex h-11 items-center justify-center border px-6 text-[0.62rem] tracking-[0.24em] uppercase transition-colors"
                >
                  Shop the sale
                </Link>
              </div>
            </div>

            <div className="bg-ivory text-ink mt-10 p-5 sm:p-8">
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
                {flashProducts.map((item) => (
                  <ProductCard
                    key={item.id}
                    product={item.product}
                    priceOverride={item.salePrice}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Complete the look */}
      {bundles.length ? (
        <section className="container-page py-20 lg:py-28">
          <Reveal>
            <SectionHeading
              eyebrow="Styled together"
              title="Complete the look"
              description="Pieces the house pairs by instinct — now at a considered price."
              href="/shop"
              linkLabel="Build your edit"
            />
          </Reveal>
          <div className="mt-12 grid gap-6 lg:grid-cols-2 lg:gap-8">
            {bundles.map((bundle) => {
              const total =
                (bundle.product.basePrice + bundle.bundledProduct.basePrice) *
                (1 - bundle.discountPercent / 100);
              return (
                <Reveal key={bundle.id}>
                  <Link
                    href={`/product/${bundle.product.slug}`}
                    className="group border-ink/10 hover:border-ink/25 grid grid-cols-[1.15fr_1fr] gap-4 border p-4 transition-colors sm:gap-6 sm:p-6"
                  >
                    <div className="bg-muted relative aspect-[4/5] overflow-hidden">
                      <EditorialImage
                        src={bundle.product.images[0]?.url ?? heroImage}
                        alt={bundle.product.name}
                        sizes="(max-width: 1024px) 40vw, 20vw"
                        className="h-full w-full"
                        parallax={false}
                        reveal={false}
                        imageClassName="group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="flex flex-col justify-between">
                      <div>
                        <p className="text-stone text-[0.56rem] tracking-[0.24em] uppercase">
                          Save {bundle.discountPercent}%
                        </p>
                        <h3 className="font-heading mt-2 text-xl leading-tight sm:text-2xl">
                          {bundle.name}
                        </h3>
                        <p className="text-stone mt-2 text-xs leading-relaxed">
                          {bundle.product.name} with {bundle.bundledProduct.name}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm tabular-nums">
                          {formatCurrency(Math.round(total))}
                          <span className="text-stone ml-2 text-[0.65rem] tracking-[0.1em] uppercase">
                            for both
                          </span>
                        </p>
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
        </section>
      ) : null}

      {/* The journal */}
      <section className="border-ink/10 border-t">
        <div className="container-page py-20 lg:py-28">
          <Reveal>
            <SectionHeading
              eyebrow="The journal"
              title="Notes from the atelier"
              href="/journal"
              linkLabel="All stories"
            />
          </Reveal>

          <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-8">
            {journalEntries.slice(0, 1).map((entry) => (
              <Reveal key={entry.slug} className="lg:col-span-7">
                <Link href={`/journal/${entry.slug}`} className="group block">
                  <EditorialImage
                    src={entry.image}
                    alt={entry.imageAlt}
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="aspect-[4/5] w-full lg:aspect-[3/4]"
                    imageClassName="group-hover:scale-[1.03]"
                  />
                  <p className="text-stone mt-4 text-[0.56rem] tracking-[0.24em] uppercase">
                    {entry.category} · {formatDate(entry.publishedAt)} ·{" "}
                    {entry.readingTime}
                  </p>
                  <h3 className="font-heading mt-3 text-[2rem] leading-tight lg:text-[2.6rem]">
                    {entry.title}
                  </h3>
                  <p className="text-stone mt-3 max-w-xl text-sm leading-7">
                    {entry.excerpt}
                  </p>
                </Link>
              </Reveal>
            ))}

            <div className="flex flex-col lg:col-span-5 lg:pl-6">
              {journalEntries.slice(1, 3).map((entry, index) => (
                <Reveal key={entry.slug} delay={index * 0.06}>
                  <Link
                    href={`/journal/${entry.slug}`}
                    className="group border-ink/10 grid grid-cols-[96px_1fr] items-start gap-5 border-b py-6 first:pt-0"
                  >
                    <EditorialImage
                      src={entry.image}
                      alt={entry.imageAlt}
                      sizes="96px"
                      className="aspect-[4/5] w-full"
                      parallax={false}
                      reveal={false}
                      imageClassName="group-hover:scale-[1.05]"
                    />
                    <div>
                      <p className="text-stone text-[0.54rem] tracking-[0.24em] uppercase">
                        {entry.category} · {formatDate(entry.publishedAt)}
                      </p>
                      <h3 className="font-heading group-hover:text-clay mt-2 text-xl leading-snug transition-colors">
                        {entry.title}
                      </h3>
                      <p className="text-stone mt-2 line-clamp-2 text-[0.78rem] leading-6">
                        {entry.excerpt}
                      </p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Closing invitation */}
      <section className="border-ink/10 bg-sand/50 border-t">
        <div className="container-editorial flex flex-col items-center py-20 text-center lg:py-28">
          <Reveal>
            <p className="eyebrow text-stone">The list</p>
            <h2 className="display-lg mx-auto mt-5 max-w-2xl">
              First to the collection.
            </h2>
            <p className="text-stone mx-auto mt-5 max-w-md text-sm leading-relaxed">
              Private previews, campaign stories and early access. Membership is free and
              always first.
            </p>
            <NewsletterSignup className="mx-auto mt-9 max-w-sm text-left" />
            <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Link
                href="/register"
                className="border-ink hover:bg-ink hover:text-ivory inline-flex h-11 items-center justify-center border px-7 text-[0.62rem] tracking-[0.24em] uppercase transition-colors"
              >
                Create an account
              </Link>
              <Link
                href="/shop"
                className="link-underline text-[0.62rem] tracking-[0.24em] uppercase"
              >
                Continue browsing
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

import { EditorialImage } from "@/components/motion/editorial-image";
import { Reveal } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { getCategories } from "@/server/repositories/catalog";

export const metadata: Metadata = {
  title: "The house",
  description:
    "VELORA is a fashion house built on considered design, small-run production and pieces made to be kept.",
};

const principles = [
  {
    title: "Small runs",
    copy: "Every piece is produced in limited numbers with the same family ateliers we started with. Nothing is over-made.",
  },
  {
    title: "Material first",
    copy: "Wool from Biella, silk from Como, leather tanned without chrome. We choose the cloth before we draw the garment.",
  },
  {
    title: "Made to be kept",
    copy: "Repairs are free for the life of the piece. We would rather mend a coat than sell you another.",
  },
];

export default async function AboutPage() {
  let categories: Awaited<ReturnType<typeof getCategories>> = [];
  try {
    categories = await getCategories();
  } catch {
    categories = [];
  }
  const hero = categories.find((category) => category.slug === "women")?.image ?? "";
  const detail = categories.find((category) => category.slug === "accessories")?.image ?? hero;

  return (
    <div>
      <section className="container-page pt-14 pb-10 lg:pt-20">
        <p className="eyebrow text-stone">The house</p>
        <SplitText
          as="h1"
          text="A house built on restraint."
          className="display-xl mt-6 max-w-4xl"
          stagger={0.06}
        />
        <Reveal delay={0.1}>
          <p className="mt-8 max-w-xl text-sm leading-7 text-stone">
            VELORA began in 2026 with a single coat and a stubborn idea: that clothing should be
            quieter than the person wearing it. We design for the long view — few pieces, made
            properly, kept for years.
          </p>
        </Reveal>
      </section>

      <EditorialImage
        src={hero}
        alt="VELORA campaign"
        sizes="100vw"
        priority
        className="h-[62svh] min-h-[420px] w-full"
        parallax={false}
      />

      <section className="container-editorial py-20 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div>
            <SplitText as="h2" text="Made slowly, worn for years." className="display-md" />
          </div>
          <div className="space-y-6 text-sm leading-7 text-stone">
            <p>
              We work in two rooms: a studio in the city and an atelier two hours north. Patterns
              are cut by hand, fittings happen in person, and every sample is worn for a week
              before it is signed off.
            </p>
            <p>
              Our collections are small by design. When a piece sells out, it is rarely remade —
              the cloth was limited, and so was the run. What remains is a wardrobe that ages
              rather than dates.
            </p>
          </div>
        </div>

        <div className="mt-20 grid gap-10 border-t border-ink/10 pt-14 md:grid-cols-3">
          {principles.map((principle, index) => (
            <Reveal key={principle.title} delay={index * 0.08}>
              <p className="text-[0.58rem] tracking-[0.24em] text-stone uppercase">
                0{index + 1}
              </p>
              <h3 className="mt-4 font-heading text-2xl">{principle.title}</h3>
              <p className="mt-3 text-sm leading-7 text-stone">{principle.copy}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="journal" className="border-y border-ink/10 bg-sand/40">
        <div className="container-editorial grid items-center gap-10 py-16 lg:grid-cols-2 lg:gap-20 lg:py-24">
          <EditorialImage
            src={detail}
            alt="Inside the atelier"
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="aspect-[4/5] w-full"
          />
          <div>
            <p className="eyebrow text-stone">The journal</p>
            <h2 className="display-md mt-5">Notes from the atelier.</h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-stone">
              Campaign stories, the people who make the clothes, and the materials we return to
              season after season. Published occasionally, never on a schedule.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Link
                href="/journal"
                className="link-underline text-[0.64rem] tracking-[0.22em] uppercase"
              >
                Read the journal
              </Link>
              <Link
                href="/register"
                className="link-underline text-[0.64rem] tracking-[0.22em] text-stone uppercase hover:text-ink"
              >
                Join the list
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-editorial py-20 lg:py-24">
        <div className="grid gap-14 md:grid-cols-2">
          <div id="privacy">
            <h2 className="font-heading text-[1.7rem]">Privacy</h2>
            <p className="mt-4 text-sm leading-7 text-stone">
              We collect only what an order requires: your name, contact details, delivery address
              and payment reference. Payment card data never reaches our servers — it is handled
              entirely by our payment partner. We do not sell or rent customer data, and marketing
              email is opt-in only.
            </p>
          </div>
          <div id="terms">
            <h2 className="font-heading text-[1.7rem]">Terms</h2>
            <p className="mt-4 text-sm leading-7 text-stone">
              Prices are shown in INR and include applicable taxes. Orders are confirmed once
              payment is authorised and are subject to stock availability. Returns are accepted
              within seven days of delivery, provided pieces are unworn with tags attached.
              Nothing here affects your statutory rights.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

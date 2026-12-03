import type { Metadata } from "next";
import Link from "next/link";

import { EditorialImage } from "@/components/motion/editorial-image";
import { Reveal } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { journalEntries } from "@/config/journal";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "The journal",
  description:
    "Stories from the VELORA atelier — tailoring, footwear, accessories and the rituals behind the collection.",
};

export default function JournalPage() {
  const [lead, ...rest] = journalEntries;

  return (
    <div className="container-page py-14 lg:py-20">
      <div className="grid gap-8 border-b border-ink/10 pb-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="eyebrow flex items-center gap-3 text-stone">
            <span aria-hidden className="h-px w-8 bg-ink/25" />
            The journal
          </p>
          <SplitText
            as="h1"
            text="Notes from the atelier."
            className="display-lg mt-6 max-w-2xl"
          />
        </div>
        <p className="max-w-sm self-end text-sm leading-7 text-stone lg:col-span-4">
          Campaign stories, the people who make the clothes, and the materials we return to season
          after season. Published occasionally, never on a schedule.
        </p>
      </div>

      {lead ? (
        <Reveal className="mt-12">
          <Link href={`/journal/${lead.slug}`} className="group grid gap-8 lg:grid-cols-2 lg:gap-16">
            <EditorialImage
              src={lead.image}
              alt={lead.imageAlt}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="aspect-[4/5] w-full"
              imageClassName="group-hover:scale-[1.03]"
            />
            <div className="flex flex-col justify-end">
              <p className="text-[0.58rem] tracking-[0.24em] text-stone uppercase">
                {lead.category} · {formatDate(lead.publishedAt)} · {lead.readingTime}
              </p>
              <h2 className="display-md mt-5 max-w-lg">{lead.title}</h2>
              <p className="mt-5 max-w-md text-sm leading-7 text-stone">{lead.excerpt}</p>
              <span className="link-underline mt-8 inline-flex w-fit items-center gap-2 text-[0.64rem] tracking-[0.22em] uppercase">
                Read the story
                <span aria-hidden>→</span>
              </span>
            </div>
          </Link>
        </Reveal>
      ) : null}

      <div className="mt-20 border-t border-ink/10 pt-4">
        {rest.map((entry, index) => (
          <Reveal key={entry.slug} delay={index * 0.05}>
            <Link
              href={`/journal/${entry.slug}`}
              className="group grid items-center gap-6 border-b border-ink/10 py-8 sm:grid-cols-[180px_1fr_auto] sm:gap-10"
            >
              <EditorialImage
                src={entry.image}
                alt={entry.imageAlt}
                sizes="180px"
                className="aspect-[4/5] w-full sm:w-[180px]"
                parallax={false}
                reveal={false}
                imageClassName="group-hover:scale-[1.04]"
              />
              <div>
                <p className="text-[0.56rem] tracking-[0.24em] text-stone uppercase">
                  {entry.category} · {formatDate(entry.publishedAt)}
                </p>
                <h2 className="mt-3 font-heading text-[1.6rem] leading-tight sm:text-[2rem]">
                  {entry.title}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-7 text-stone">{entry.excerpt}</p>
              </div>
              <span className="hidden text-[0.62rem] tracking-[0.22em] uppercase sm:inline-flex sm:items-center sm:gap-2">
                {entry.readingTime}
                <span
                  aria-hidden
                  className="transition-transform duration-500 group-hover:translate-x-1"
                >
                  →
                </span>
              </span>
            </Link>
          </Reveal>
        ))}
      </div>

      <div className="mt-16 flex flex-col items-center text-center">
        <p className="eyebrow text-stone">The list</p>
        <h2 className="display-md mt-4 max-w-xl">First to the stories.</h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-stone">
          New writing, private previews and early access to each collection.
        </p>
        <Link
          href="/register"
          className="mt-8 inline-flex h-12 items-center justify-center bg-ink px-9 text-[0.64rem] tracking-[0.24em] text-ivory uppercase transition-opacity hover:opacity-85"
        >
          Join VELORA
        </Link>
      </div>
    </div>
  );
}

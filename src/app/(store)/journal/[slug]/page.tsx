import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { EditorialImage } from "@/components/motion/editorial-image";
import { Reveal } from "@/components/motion/reveal";
import { getAdjacentEntries, getJournalEntry, journalEntries } from "@/config/journal";
import { formatDate } from "@/lib/format";

type PageParams = { slug: string };

export function generateStaticParams() {
  return journalEntries.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getJournalEntry(slug);

  if (!entry) return { title: "Story not found" };

  return {
    title: entry.title,
    description: entry.excerpt,
    openGraph: {
      title: `${entry.title} · VELORA Journal`,
      description: entry.excerpt,
      images: [{ url: entry.image }],
    },
  };
}

export default async function JournalEntryPage({ params }: { params: Promise<PageParams> }) {
  const { slug } = await params;
  const entry = getJournalEntry(slug);

  if (!entry) notFound();

  const { previous, next } = getAdjacentEntries(slug);

  return (
    <article className="pb-20">
      <div className="container-editorial pt-10">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-[0.58rem] tracking-[0.2em] text-stone uppercase"
        >
          <Link href="/" className="transition-colors hover:text-ink">
            Home
          </Link>
          <span aria-hidden>/</span>
          <Link href="/journal" className="transition-colors hover:text-ink">
            Journal
          </Link>
          <span aria-hidden>/</span>
          <span className="truncate text-ink">{entry.category}</span>
        </nav>

        <header className="mx-auto mt-12 max-w-3xl text-center">
          <p className="text-[0.58rem] tracking-[0.24em] text-stone uppercase">
            {entry.category} · {formatDate(entry.publishedAt)} · {entry.readingTime}
          </p>
          <h1 className="display-lg mt-6">{entry.title}</h1>
          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-stone">{entry.excerpt}</p>
        </header>
      </div>

      <EditorialImage
        src={entry.image}
        alt={entry.imageAlt}
        sizes="100vw"
        priority
        className="mt-12 aspect-[4/5] w-full sm:aspect-[16/10]"
      />

      <div className="container-editorial">
        <div className="mx-auto mt-14 max-w-[42rem]">
          {entry.paragraphs.map((paragraph, index) => (
            <Reveal key={index} delay={index * 0.04}>
              <p
                className={
                  index === 0
                    ? "text-[1.05rem] leading-8 text-ink first-letter:float-left first-letter:mt-1 first-letter:mr-2 first-letter:font-heading first-letter:text-[3.4rem] first-letter:leading-[0.8]"
                    : "mt-6 text-[0.95rem] leading-8 text-stone"
                }
              >
                {paragraph}
              </p>
            </Reveal>
          ))}

          {entry.pullQuote ? (
            <Reveal>
              <blockquote className="my-14 border-y border-ink/10 py-10 text-center">
                <p className="font-heading text-[1.9rem] leading-tight italic sm:text-[2.6rem]">
                  “{entry.pullQuote}”
                </p>
                <footer className="mt-5 text-[0.58rem] tracking-[0.24em] text-stone uppercase">
                  VELORA — the house notes
                </footer>
              </blockquote>
            </Reveal>
          ) : null}
        </div>

        <div className="mx-auto mt-16 grid max-w-[42rem] gap-6 border-t border-ink/10 pt-10 sm:grid-cols-2">
          <Link
            href={entry.shopHref}
            className="group flex flex-col justify-between border border-ink/10 p-6 transition-colors hover:border-ink/30"
          >
            <div>
              <p className="eyebrow text-stone">Shop the story</p>
              <p className="mt-3 font-heading text-xl leading-tight">
                The pieces behind this issue
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-2 text-[0.6rem] tracking-[0.22em] uppercase">
              Browse
              <span
                aria-hidden
                className="transition-transform duration-500 group-hover:translate-x-1"
              >
                →
              </span>
            </span>
          </Link>

          <Link
            href="/journal"
            className="group flex flex-col justify-between border border-ink/10 p-6 transition-colors hover:border-ink/30"
          >
            <div>
              <p className="eyebrow text-stone">Keep reading</p>
              <p className="mt-3 font-heading text-xl leading-tight">All journal entries</p>
            </div>
            <span className="mt-6 inline-flex items-center gap-2 text-[0.6rem] tracking-[0.22em] uppercase">
              The journal
              <span
                aria-hidden
                className="transition-transform duration-500 group-hover:translate-x-1"
              >
                →
              </span>
            </span>
          </Link>
        </div>

        {previous || next ? (
          <nav
            aria-label="More journal entries"
            className="mt-16 grid gap-6 border-t border-ink/10 pt-10 sm:grid-cols-2"
          >
            {previous ? (
              <Link href={`/journal/${previous.slug}`} className="group">
                <p className="text-[0.56rem] tracking-[0.24em] text-stone uppercase">
                  Previous — {previous.category}
                </p>
                <p className="mt-2 font-heading text-lg leading-snug transition-colors group-hover:text-clay">
                  {previous.title}
                </p>
              </Link>
            ) : null}
            {next ? (
              <Link href={`/journal/${next.slug}`} className="group sm:text-right">
                <p className="text-[0.56rem] tracking-[0.24em] text-stone uppercase">
                  Next — {next.category}
                </p>
                <p className="mt-2 font-heading text-lg leading-snug transition-colors group-hover:text-clay">
                  {next.title}
                </p>
              </Link>
            ) : null}
          </nav>
        ) : null}
      </div>
    </article>
  );
}

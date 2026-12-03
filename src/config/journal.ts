/**
 * The journal is editorial content rather than catalogue data, so it lives in
 * this file. Add, edit or reorder entries here — the index page, article pages
 * and the homepage section all read from this list.
 */
export type JournalEntry = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  publishedAt: string;
  readingTime: string;
  paragraphs: string[];
  pullQuote?: string;
  /** Catalogue landing page for the pieces behind the story. */
  shopHref: string;
};

export const journalEntries: JournalEntry[] = [
  {
    slug: "the-case-for-one-good-jacket",
    title: "The case for one good jacket",
    category: "Tailoring",
    excerpt:
      "A jacket is the closest thing menswear has to architecture: structure, proportion, and a little restraint.",
    image: "/images/editorial/men.jpg",
    imageAlt: "A tailored camel jacket photographed against concrete",
    publishedAt: "2026-11-18",
    readingTime: "4 min read",
    shopHref: "/shop?category=men",
    paragraphs: [
      "There is a moment, somewhere between the first fitting and the third, when a jacket stops being a garment and becomes a shape you recognise. The shoulder sits where it was always meant to sit. The lapel rolls rather than folds. Nothing announces itself.",
      "We build ours on a half-canvas, which is a quiet way of saying the chest has a memory. It takes longer. It costs more. But it means the jacket learns the person wearing it instead of asking the person to learn the jacket.",
      "The camel version in the Autumn collection was cut from a 14oz wool-linen with a slightly dry hand, the kind of cloth that photographs flat and moves beautifully. We kept the trouser wide and unstructured so the whole thing reads as a suit that happens to be worn, not a suit that happens to be on.",
    ],
    pullQuote: "Structure should be felt, not seen.",
  },
  {
    slug: "made-for-walking",
    title: "Made for walking",
    category: "Footwear",
    excerpt:
      "On loafers, long pavements, and why the best shoes are the ones you forget you are wearing.",
    image: "/images/editorial/footwear.jpg",
    imageAlt: "Tan leather loafers resting on travertine steps",
    publishedAt: "2026-11-04",
    readingTime: "3 min read",
    shopHref: "/shop?category=footwear",
    paragraphs: [
      "A shoe is judged twice: once when you take it out of the box, and again eleven hours later when you are still standing. The second judgement is the only one that matters.",
      "Our penny loafer is sewn on a rounded last with a slightly higher vamp, so it holds the foot without pressing across the instep. The leather is a vegetable-tanned calf that starts firm and ends soft — the reverse of most modern footwear, which arrives comfortable and collapses by the second season.",
      "Tan was not the obvious choice. Black would have been safer. But tan ages with a little more honesty: it scuffs where you walk, lightens where the sun hits it, and after a year it looks like a record of where you have been.",
    ],
  },
  {
    slug: "the-finishing-gestures",
    title: "The finishing gestures",
    category: "Accessories",
    excerpt:
      "A bag, a pair of sunglasses, a bracelet: the three objects that decide how a look is read.",
    image: "/images/editorial/accessories.jpg",
    imageAlt: "A leather bag, tortoiseshell sunglasses and a gold chain on travertine",
    publishedAt: "2026-10-22",
    readingTime: "5 min read",
    shopHref: "/shop?category=accessories",
    paragraphs: [
      "Accessories are punctuation. Used sparingly they clarify the sentence; used generously they interrupt it. The house rule is simple: one object should be doing the work, and the rest should agree with it.",
      "For Autumn we photographed three: a soft-sided tote in vegetable-tanned leather, a tortoiseshell frame with a slightly lifted corner, and a chain bracelet fine enough to disappear under a cuff. None of them match. All of them belong together, which is a different and more useful thing.",
      "The tote is unlined on purpose — it slouches against the body instead of standing away from it — and holds a laptop, a paperback and a folded jacket without becoming luggage. We tested it for a season before producing it. It is still the bag most of the studio carries.",
    ],
    pullQuote: "One object should be doing the work.",
  },
  {
    slug: "a-quieter-ritual",
    title: "A quieter ritual",
    category: "Beauty",
    excerpt:
      "Four steps, three minutes, no theatre. What the house actually does in the morning.",
    image: "/images/editorial/beauty.jpg",
    imageAlt: "An amber dropper bottle beside stone bowls in warm light",
    publishedAt: "2026-10-02",
    readingTime: "3 min read",
    shopHref: "/shop?category=beauty",
    paragraphs: [
      "The beauty shelf is where the industry sells the most and says the least. We wanted the opposite: fewer bottles, clearer ingredients, and a routine short enough to actually keep.",
      "The serum is built on squalane and niacinamide, with no fragrance beyond what the ingredients themselves carry. It goes on damp skin, three drops, and disappears in about eleven seconds. The saffron parfum came later, at the request of everyone who kept asking what the studio smelled like.",
      "Our advice is unglamorous: cleanse gently, hydrate properly, wear sunscreen, and stop buying things you will not finish. Everything else is decoration.",
    ],
  },
];

export function getJournalEntry(slug: string) {
  return journalEntries.find((entry) => entry.slug === slug);
}

export function getAdjacentEntries(slug: string) {
  const index = journalEntries.findIndex((entry) => entry.slug === slug);
  if (index === -1) return { previous: null, next: null };

  return {
    previous: journalEntries[(index - 1 + journalEntries.length) % journalEntries.length] ?? null,
    next: journalEntries[(index + 1) % journalEntries.length] ?? null,
  };
}

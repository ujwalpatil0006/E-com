import OpenAI from "openai";

import { formatCurrency } from "@/lib/format";
import { getServerEnv } from "@/lib/env";
import { db } from "@/lib/db";

export type AssistantProduct = {
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  image: string | null;
  category: string;
  brand: string;
};

export type AssistantReply = {
  reply: string;
  products: AssistantProduct[];
  followUps: string[];
};

type ChatMessage = { role: "user" | "assistant"; content: string };

type CatalogItem = AssistantProduct & {
  tags: string[];
  description: string;
  soldCount: number;
};

const stopwords = new Set([
  "the",
  "and",
  "for",
  "with",
  "you",
  "your",
  "can",
  "what",
  "whats",
  "show",
  "find",
  "looking",
  "need",
  "want",
  "something",
  "please",
  "hey",
  "hi",
  "hello",
  "aria",
  "velora",
  "under",
  "below",
  "less",
  "than",
  "upto",
  "about",
  "some",
  "any",
  "best",
  "good",
  "new",
]);

async function loadCatalog(): Promise<CatalogItem[]> {
  const products = await db.product.findMany({
    where: { status: "ACTIVE", deletedAt: null },
    select: {
      name: true,
      slug: true,
      basePrice: true,
      compareAtPrice: true,
      shortDescription: true,
      description: true,
      tags: true,
      soldCount: true,
      category: { select: { name: true } },
      brand: { select: { name: true } },
      images: { take: 1, orderBy: { sortOrder: "asc" }, select: { url: true } },
      variants: { where: { isActive: true }, select: { price: true } },
    },
    orderBy: [{ isFeatured: "desc" }, { soldCount: "desc" }],
    take: 60,
  });

  return products.map((product) => ({
    slug: product.slug,
    name: product.name,
    price: product.variants.length
      ? Math.min(...product.variants.map((variant) => variant.price))
      : product.basePrice,
    compareAtPrice: product.compareAtPrice,
    image: product.images[0]?.url ?? null,
    category: product.category.name,
    brand: product.brand.name,
    tags: product.tags,
    description: product.shortDescription ?? product.description,
    soldCount: product.soldCount,
  }));
}

function parseBudget(message: string) {
  const match = message.match(
    /(?:under|below|less than|upto|up to|within|budget|₹|rs\.?|inr)\s*₹?\s*([\d,]+)/i,
  );
  if (!match) return null;
  const value = Number(match[1].replaceAll(",", ""));
  return Number.isFinite(value) && value > 0 ? value * 100 : null;
}

function mockReply(message: string, catalog: CatalogItem[]): AssistantReply {
  const text = message.toLowerCase();
  const budget = parseBudget(text);

  if (/^(hi|hey|hello|yo|hola|namaste)\b/.test(text.trim())) {
    return {
      reply:
        "Hey, I'm Aria — your VELORA stylist. Tell me the vibe, occasion or budget and I'll pull a few pieces that fit.",
      products: catalog.slice(0, 3).map(toPublic),
      followUps: ["What's trending?", "Style me for a night out", "Hoodies under ₹3,000"],
    };
  }

  const tokens = text
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2 && !stopwords.has(token));

  const scored = catalog
    .map((product) => {
      const haystack = `${product.name} ${product.category} ${product.brand} ${product.tags.join(
        " ",
      )} ${product.description}`.toLowerCase();
      let score = 0;
      for (const token of tokens) {
        const root = token.endsWith("s") ? token.slice(0, -1) : token;
        if (product.name.toLowerCase().includes(root)) score += 4;
        if (product.category.toLowerCase().includes(root)) score += 3;
        if (product.tags.some((tag) => tag.toLowerCase().includes(root))) score += 2;
        if (haystack.includes(root)) score += 1;
      }
      return { product, score };
    })
    .filter((entry) => (budget ? entry.product.price <= budget : true))
    .sort((a, b) =>
      b.score === a.score ? b.product.soldCount - a.product.soldCount : b.score - a.score,
    );

  const relevant = scored.filter((entry) => entry.score > 0).slice(0, 3);
  const picks = relevant.length
    ? relevant
    : scored.slice(0, 3);

  if (!picks.length) {
    return {
      reply: `I couldn't find anything under ${formatCurrency(
        budget ?? 0,
      )} right now. Try raising the budget a little or tell me a category — tees, hoodies, cargos or accessories.`,
      products: [],
      followUps: ["Show me new arrivals", "Best sellers", "Something under ₹2,500"],
    };
  }

  const names = picks.map((entry) => entry.product.name);
  const budgetLine = budget ? ` under ${formatCurrency(budget)}` : "";
  let reply: string;

  if (!relevant.length && tokens.length) {
    reply = `I couldn't find an exact match for that${budgetLine}, but these are the closest pieces our stylists love right now. Want me to widen the budget or try another style?`;
  } else if (picks.length === 1) {
    reply = `For${budgetLine || " that vibe"}, I'd go with the ${names[0]}. It's one of our strongest pieces right now.`;
  } else {
    reply = `Here are ${picks.length} picks${budgetLine} that match. Start with the ${names[0]} — it has the strongest reviews, then explore the rest.`;
  }

  const category = picks[0].product.category;
  return {
    reply,
    products: picks.map((entry) => toPublic(entry.product)),
    followUps: [
      `More ${category.toLowerCase()} picks`,
      "What's trending this week?",
      "Style it for me",
    ],
  };
}

function toPublic(product: CatalogItem): AssistantProduct {
  return {
    slug: product.slug,
    name: product.name,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    image: product.image,
    category: product.category,
    brand: product.brand,
  };
}

function liveReply(
  messages: ChatMessage[],
  catalog: CatalogItem[],
  apiKey: string,
  model: string,
): Promise<AssistantReply> {
  const client = new OpenAI({ apiKey });

  const catalogContext = catalog
    .slice(0, 40)
    .map(
      (product) =>
        `- slug=${product.slug} | ${product.name} | ${product.category} | ${product.brand} | ${formatCurrency(
          product.price,
        )} | tags: ${product.tags.join(", ") || "none"} | ${product.description.slice(0, 120)}`,
    )
    .join("\n");

  return client.chat.completions
    .create({
      model,
      temperature: 0.6,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are Aria, the VELORA shopping concierge. VELORA is a premium Indian fashion label ("Wear the future"). Be warm, concise (max 80 words), and never invent products. Recommend 1-3 products ONLY from the catalogue below using their exact slug. If nothing fits, say so and suggest browsing. Return strict JSON: {"reply": string, "productSlugs": string[], "followUps": string[]} with 2-3 short follow-up suggestions.

CATALOGUE:
${catalogContext}`,
        },
        ...messages.map((message) => ({
          role: message.role,
          content: message.content,
        })),
      ],
    })
    .then((response) => {
      const raw = response.choices[0]?.message?.content ?? "";
      const parsed = JSON.parse(raw) as {
        reply?: string;
        productSlugs?: string[];
        followUps?: string[];
      };
      const bySlug = new Map(catalog.map((product) => [product.slug, product]));
      const products = (parsed.productSlugs ?? [])
        .map((slug) => bySlug.get(slug))
        .filter((product): product is CatalogItem => Boolean(product))
        .slice(0, 3)
        .map(toPublic);

      return {
        reply:
          parsed.reply?.slice(0, 600) ??
          "I'm here to help you find the right piece — tell me the vibe or budget.",
        products,
        followUps: (parsed.followUps ?? [])
          .filter((entry): entry is string => typeof entry === "string")
          .slice(0, 3),
      };
    });
}

export async function getAssistantReply(messages: ChatMessage[]): Promise<AssistantReply> {
  const catalog = await loadCatalog();
  const last = messages[messages.length - 1]?.content ?? "";
  const env = getServerEnv();

  if (env.AI_MODE === "live" && env.OPENAI_API_KEY) {
    try {
      const reply = await liveReply(
        messages.slice(-6),
        catalog,
        env.OPENAI_API_KEY,
        env.OPENAI_MODEL,
      );
      return reply;
    } catch (error) {
      console.error("assistant live mode failed, using mock", error);
    }
  }

  return mockReply(last, catalog);
}

"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Loader2, Send, Sparkles, X } from "lucide-react";

import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

type Product = {
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  image: string | null;
  category: string;
  brand: string;
};

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: Product[];
  followUps?: string[];
};

const greeting: Message = {
  id: "greeting",
  role: "assistant",
  content:
    "Hey, I'm Aria — your VELORA stylist. Tell me the occasion, vibe or budget and I'll find pieces that fit.",
  followUps: ["What's trending?", "Style me for a night out", "Hoodies under ₹3,000"],
};

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([greeting]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, loading, open]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;

    const userMessage: Message = {
      id: `user-${messages.length}`,
      role: "user",
      content,
    };
    const nextMessages = [...messages, userMessage];

    setMessages(nextMessages);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Aria couldn't answer that. Please try again.");
        setLoading(false);
        return;
      }

      setMessages((current) => [
        ...current,
        {
          id: `assistant-${nextMessages.length}`,
          role: "assistant",
          content: data.reply,
          products: data.products,
          followUps: data.followUps,
        },
      ]);
      setLoading(false);
    } catch {
      setError("Aria couldn't reach the studio. Please try again.");
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label={open ? "Close VELORA concierge" : "Open VELORA concierge"}
        className="fixed right-4 bottom-4 z-50 flex size-13 items-center justify-center rounded-full bg-ink text-white shadow-[0_16px_40px_-12px_rgba(20,10,50,0.6)] transition-transform hover:scale-105 sm:right-6 sm:bottom-6"
      >
        {open ? (
          <X className="size-5" />
        ) : (
          <span className="relative">
            <Sparkles className="size-5" />
            <span className="absolute -top-1 -right-1 size-2 rounded-full bg-gradient-to-br from-primary to-cyan-400" />
          </span>
        )}
      </button>

      {open ? (
        <section
          aria-label="VELORA concierge"
          className="fixed inset-x-3 bottom-20 z-50 flex max-h-[min(620px,calc(100svh-7rem))] flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-[0_30px_80px_-30px_rgba(20,10,50,0.45)] sm:inset-x-auto sm:right-6 sm:bottom-24 sm:w-[380px]"
        >
          <header className="relative overflow-hidden bg-ink px-4 py-3.5 text-white">
            <div
              aria-hidden
              className="absolute -top-16 -right-10 size-40 rounded-full bg-gradient-to-br from-primary/50 to-cyan-400/30 blur-2xl"
            />
            <div className="relative flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-full bg-white/10">
                <Sparkles className="size-4 text-cyan-200" />
              </span>
              <div>
                <p className="text-sm font-medium">Aria · VELORA concierge</p>
                <p className="flex items-center gap-1 text-[0.62rem] text-white/60">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  Online · styling in seconds
                </p>
              </div>
            </div>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3.5">
            {messages.map((message) => (
              <div key={message.id} className="space-y-2">
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed",
                    message.role === "user"
                      ? "ml-auto rounded-br-sm bg-ink text-white"
                      : "rounded-bl-sm bg-muted text-ink",
                  )}
                >
                  {message.content}
                </div>

                {message.products?.length ? (
                  <div className="space-y-1.5">
                    {message.products.map((product) => (
                      <Link
                        key={product.slug}
                        href={`/product/${product.slug}`}
                        className="flex items-center gap-2.5 rounded-xl border border-border p-1.5 transition-colors hover:border-primary/40 hover:bg-primary/[0.03]"
                      >
                        <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                          {product.image ? (
                            <Image
                              src={product.image}
                              alt={product.name}
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[0.68rem] font-medium text-ink">
                            {product.name}
                          </p>
                          <p className="text-[0.58rem] text-muted-foreground">
                            {product.brand} · {product.category}
                          </p>
                          <p className="text-[0.65rem] font-medium text-ink">
                            {formatCurrency(product.price)}
                            {product.compareAtPrice ? (
                              <span className="ml-1 text-[0.58rem] font-normal text-muted-foreground line-through">
                                {formatCurrency(product.compareAtPrice)}
                              </span>
                            ) : null}
                          </p>
                        </div>
                        <ArrowUpRight className="mr-1 size-3.5 shrink-0 text-muted-foreground" />
                      </Link>
                    ))}
                  </div>
                ) : null}

                {message.followUps?.length && message.role === "assistant" ? (
                  <div className="flex flex-wrap gap-1.5">
                    {message.followUps.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => send(suggestion)}
                        disabled={loading}
                        className="rounded-full border border-border px-2 py-1 text-[0.58rem] text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-50"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}

            {loading ? (
              <div className="flex max-w-[85%] items-center gap-1.5 rounded-2xl rounded-bl-sm bg-muted px-3 py-2 text-xs text-muted-foreground">
                <Loader2 className="size-3 animate-spin" />
                Aria is curating…
              </div>
            ) : null}

            {error ? (
              <p className="rounded-lg border border-destructive/20 bg-destructive/5 px-2.5 py-2 text-[0.65rem] text-destructive">
                {error}
              </p>
            ) : null}

            <div ref={endRef} />
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              send(input);
            }}
            className="border-t border-border p-2.5"
          >
            <div className="flex items-center gap-1.5">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={600}
                placeholder="Ask Aria for a recommendation…"
                aria-label="Message Aria"
                className="h-9 min-w-0 flex-1 rounded-full border border-border bg-muted/40 px-3.5 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-white disabled:opacity-40"
              >
                {loading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4" />
                )}
              </button>
            </div>
            <p className="mt-1.5 text-center text-[0.55rem] text-muted-foreground">
              AI styling suggestions · vetted by VELORA
            </p>
          </form>
        </section>
      ) : null}
    </>
  );
}

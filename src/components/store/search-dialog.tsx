"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Search, X } from "lucide-react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

type Suggestion = {
  id: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  brand: string;
  category: string;
};

const popular = ["Hoodie", "Running shoes", "Headphones", "Silk dress", "Serum", "Backpack"];

function highlight(text: string, query: string) {
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .filter((term) => term.length >= 2);

  if (!terms.length) return text;

  const pattern = new RegExp(`(${terms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");

  return text.split(pattern).map((part, index) =>
    terms.includes(part.toLowerCase()) ? (
      <mark key={index} className="bg-transparent font-medium text-clay">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export function SearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    const term = query.trim();

    if (term.length < 2) return;

    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(term)}`, {
          signal: controller.signal,
        });
        const data = (await response.json()) as { products?: Suggestion[] };
        setResults(data.products ?? []);
      } catch (error) {
        if ((error as Error).name !== "AbortError") setResults([]);
      } finally {
        setLoading(false);
      }
    }, 120);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query]);

  function handleOpenChange(next: boolean) {
    if (!next) {
      setQuery("");
      setResults([]);
      setLoading(false);
    }
    onOpenChange(next);
  }

  function handleQueryChange(value: string) {
    setQuery(value);
    setResults([]);
    setLoading(value.trim().length >= 2);
  }

  function goToSearch(term: string) {
    const value = term.trim();
    if (!value) return;
    handleOpenChange(false);
    router.push(`/shop?q=${encodeURIComponent(value)}`);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="top-[12vh] max-w-2xl translate-y-0 gap-0 overflow-hidden p-0"
      >
        <DialogTitle className="sr-only">Search VELORA</DialogTitle>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            goToSearch(query);
          }}
          className="flex items-center gap-3 border-b border-border px-4 py-3"
        >
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <Input
            ref={inputRef}
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            placeholder="Search products, brands and categories…"
            className="h-9 flex-1 border-0 bg-transparent px-0 text-base shadow-none focus-visible:ring-0"
          />
          {loading ? <Loader2 className="size-4 animate-spin text-muted-foreground" /> : null}
          {query ? (
            <button
              type="button"
              onClick={() => handleQueryChange("")}
              className="text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          ) : (
            <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:block">
              ESC
            </kbd>
          )}
        </form>

        <div className="max-h-[52vh] overflow-y-auto p-3">
          {query.trim().length >= 2 ? (
            loading && !results.length ? (
              <div className="space-y-1 px-1 py-1" aria-busy="true">
                {[0, 1, 2].map((row) => (
                  <div key={row} className="flex items-center gap-3 px-2 py-2.5">
                    <span className="size-12 shrink-0 animate-pulse bg-muted" />
                    <span className="flex-1 space-y-2">
                      <span className="block h-2.5 w-2/3 animate-pulse bg-muted" />
                      <span className="block h-2 w-1/3 animate-pulse bg-muted" />
                    </span>
                  </div>
                ))}
              </div>
            ) : results.length ? (
              <ul className="space-y-1">
                {results.map((product) => (
                  <li key={product.id}>
                    <Link
                      href={`/product/${product.slug}`}
                      onClick={() => onOpenChange(false)}
                      className="flex items-center gap-3 rounded-sm px-2 py-2.5 transition-colors hover:bg-muted"
                    >
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink">
                          {highlight(product.name, query)}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {product.brand} · {product.category}
                        </span>
                      </span>
                      <span className="text-sm font-semibold text-ink">
                        {formatCurrency(product.price)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-3 py-10 text-center">
                <p className="text-sm font-medium text-ink">No matches for “{query}”</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Try a broader term or browse the full collection.
                </p>
              </div>
            )
          ) : (
            <div className="px-2 py-2">
              <p className="px-1 text-[0.7rem] font-medium tracking-[0.2em] text-muted-foreground uppercase">
                Popular right now
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {popular.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => goToSearch(term)}
                    className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => goToSearch(query)}
          className={cn(
            "flex items-center justify-between border-t border-border bg-muted/40 px-4 py-3 text-left transition-colors hover:bg-muted",
            !query.trim() && "pointer-events-none opacity-50",
          )}
        >
          <span className="text-xs text-muted-foreground">
            Press <span className="font-medium text-ink">Enter</span> to see all results
          </span>
          <ArrowRight className="size-4 text-muted-foreground" />
        </button>
      </DialogContent>
    </Dialog>
  );
}

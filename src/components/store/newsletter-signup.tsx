"use client";

import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Minimal, line-only capture form. Posts to /api/newsletter so the address is
 * stored once and re-subscribing stays silent.
 */
export function NewsletterSignup({
  className,
  inputClassName,
  buttonClassName,
  onDark = false,
}: {
  className?: string;
  inputClassName?: string;
  buttonClassName?: string;
  onDark?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("loading");
    setError(null);

    const response = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, source: "homepage" }),
    }).catch(() => null);

    if (!response?.ok) {
      const data = (await response?.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Something went wrong. Please try again.");
      setStatus("idle");
      return;
    }

    setStatus("done");
    setEmail("");
  }

  if (status === "done") {
    return (
      <p
        className={cn(
          "text-[0.7rem] tracking-[0.14em] uppercase",
          onDark ? "text-ivory/80" : "text-stone",
          className,
        )}
        role="status"
      >
        You&apos;re on the list — the next collection, first.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className={cn("w-full max-w-md", className)}>
      <div
        className={cn(
          "flex items-center gap-3 border-b pb-3",
          onDark ? "border-ivory/25" : "border-ink/25",
        )}
      >
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email address"
          className={cn(
            "h-8 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-current/45",
            onDark ? "text-ivory placeholder:text-ivory/45" : "text-ink placeholder:text-stone/70",
            inputClassName,
          )}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className={cn(
            "group inline-flex shrink-0 items-center gap-2 text-[0.62rem] tracking-[0.22em] uppercase disabled:opacity-50",
            onDark ? "text-ivory" : "text-ink",
            buttonClassName,
          )}
        >
          {status === "loading" ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <>
              Subscribe
              <ArrowRight className="size-3.5 stroke-[1.4] transition-transform duration-500 group-hover:translate-x-1" />
            </>
          )}
        </button>
      </div>
      {error ? (
        <p className={cn("mt-2 text-[0.68rem]", onDark ? "text-ivory/70" : "text-destructive")}>
          {error}
        </p>
      ) : null}
    </form>
  );
}

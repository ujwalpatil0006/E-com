"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Star } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function ReviewForm({ slug }: { slug: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <p className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 text-xs text-emerald-700">
        Thanks — your review is live.
      </p>
    );
  }

  if (!open) {
    return (
      <Button
        variant="outline"
        className="h-8 gap-1.5 text-xs"
        onClick={() => setOpen(true)}
      >
        <Star className="size-3.5" />
        Write a review
      </Button>
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!rating) {
      setError("Choose a star rating.");
      return;
    }
    setSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/products/${slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, title, comment }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Could not publish your review.");
        setSaving(false);
        return;
      }

      toast.success("Review published");
      setDone(true);
      setSaving(false);
      router.refresh();
    } catch {
      setError("We couldn't reach the server. Please try again.");
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="w-full space-y-3 rounded-xl border border-border bg-white p-4 sm:max-w-md"
    >
      <div>
        <p className="text-sm font-medium text-ink">Share your experience</p>
        <p className="text-[0.65rem] text-muted-foreground">
          Verified purchase · published instantly
        </p>
      </div>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setRating(value)}
            onMouseEnter={() => setHover(value)}
            onMouseLeave={() => setHover(0)}
            aria-label={`${value} star${value === 1 ? "" : "s"}`}
            className="p-0.5"
          >
            <Star
              className={cn(
                "size-5 transition-colors",
                value <= (hover || rating)
                  ? "fill-amber-400 text-amber-400"
                  : "text-muted-foreground/40",
              )}
            />
          </button>
        ))}
        <span className="ml-1 text-[0.65rem] text-muted-foreground">
          {rating ? `${rating}/5` : "Tap to rate"}
        </span>
      </div>
      <div className="space-y-1">
        <Label htmlFor="review-title" className="text-[0.68rem]">
          Headline (optional)
        </Label>
        <Input
          id="review-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={80}
          placeholder="Lives up to the hype"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="review-comment" className="text-[0.68rem]">
          Review
        </Label>
        <Textarea
          id="review-comment"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={3}
          minLength={10}
          maxLength={1200}
          required
          placeholder="Fit, fabric, how you styled it…"
          className="text-xs"
        />
      </div>
      {error ? (
        <p className="rounded-md border border-destructive/20 bg-destructive/5 px-2.5 py-2 text-[0.65rem] text-destructive">
          {error}
        </p>
      ) : null}
      <div className="flex gap-2">
        <Button type="submit" className="h-8 text-xs" disabled={saving}>
          {saving ? <Loader2 className="size-3.5 animate-spin" /> : null}
          Publish review
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-8 text-xs"
          onClick={() => setOpen(false)}
          disabled={saving}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FolderPlus, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Item = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  productCount: number;
  isFeatured?: boolean;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");
}

export function TaxonomyPanel({
  kind,
  items,
}: {
  kind: "category" | "brand";
  items: Item[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [featured, setFeatured] = useState(false);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const label = kind === "category" ? "category" : "brand";
  const plural = kind === "category" ? "categories" : "brands";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/${plural}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim(),
          description: description.trim(),
          ...(kind === "category"
            ? { image: image.trim(), isFeatured: featured }
            : { logo: image.trim() }),
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? `Could not create this ${label}.`);
        setSaving(false);
        return;
      }

      toast.success(`${label[0]?.toUpperCase()}${label.slice(1)} created`);
      setName("");
      setSlug("");
      setDescription("");
      setImage("");
      setFeatured(false);
      setOpen(false);
      setSaving(false);
      router.refresh();
    } catch {
      setError("We couldn't reach the server. Please try again.");
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (confirmId !== id) {
      setConfirmId(id);
      return;
    }
    setRemoving(id);
    try {
      const response = await fetch(`/api/admin/${plural}/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error ?? `Could not remove this ${label}.`);
        setRemoving(null);
        return;
      }
      toast.success(`${label[0]?.toUpperCase()}${label.slice(1)} removed`);
      setConfirmId(null);
      setRemoving(null);
      router.refresh();
    } catch {
      toast.error(`Could not remove this ${label}.`);
      setRemoving(null);
    }
  }

  return (
    <section className="rounded-xl border border-border bg-white p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <FolderPlus className="size-3.5 text-primary" />
          <h2 className="font-heading text-sm font-semibold capitalize text-ink">{plural}</h2>
          <span className="rounded-full bg-muted px-1.5 py-0.5 text-[0.55rem] text-muted-foreground">
            {items.length}
          </span>
        </div>
        <Button
          variant="outline"
          className="h-7 gap-1 px-2 text-[0.65rem]"
          onClick={() => setOpen((current) => !current)}
        >
          <Plus className="size-3" />
          New
        </Button>
      </div>

      {open ? (
        <form onSubmit={submit} className="mt-3 space-y-2 rounded-lg border border-border p-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor={`${kind}-name`} className="text-[0.62rem]">
                Name
              </Label>
              <Input
                id={`${kind}-name`}
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setSlug(slugify(event.target.value));
                }}
                required
                minLength={2}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`${kind}-slug`} className="text-[0.62rem]">
                Slug
              </Label>
              <Input
                id={`${kind}-slug`}
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                required
                className="h-8 font-mono text-xs"
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor={`${kind}-description`} className="text-[0.62rem]">
              Description
            </Label>
            <Input
              id={`${kind}-description`}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="h-8 text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor={`${kind}-image`} className="text-[0.62rem]">
              {kind === "category" ? "Image URL" : "Logo URL"}
            </Label>
            <Input
              id={`${kind}-image`}
              value={image}
              onChange={(event) => setImage(event.target.value)}
              placeholder="https://images.unsplash.com/…"
              className="h-8 font-mono text-[0.65rem]"
            />
          </div>
          {kind === "category" ? (
            <label className="flex items-center gap-2 text-[0.65rem] text-ink">
              <input
                type="checkbox"
                checked={featured}
                onChange={(event) => setFeatured(event.target.checked)}
                className="size-3.5 accent-primary"
              />
              Feature on homepage
            </label>
          ) : null}
          {error ? <p className="text-[0.62rem] text-destructive">{error}</p> : null}
          <div className="flex gap-2">
            <Button type="submit" className="h-7 text-[0.65rem]" disabled={saving}>
              {saving ? <Loader2 className="size-3 animate-spin" /> : null}
              Create
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-7 text-[0.65rem]"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : null}

      <div className="mt-3 divide-y divide-border">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-3 py-2">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-xs font-medium text-ink">
                {item.name}
                {item.isFeatured ? (
                  <span className="rounded-full bg-primary/10 px-1 py-0.5 text-[0.5rem] text-primary">
                    featured
                  </span>
                ) : null}
              </p>
              <p className="font-mono text-[0.58rem] text-muted-foreground">
                /{item.slug} · {item.productCount} products
              </p>
            </div>
            <button
              type="button"
              onClick={() => remove(item.id)}
              disabled={removing === item.id}
              className={cn(
                "grid size-6 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-destructive/5 hover:text-destructive",
                confirmId === item.id && "bg-destructive/10 text-destructive",
              )}
              aria-label={`Remove ${item.name}`}
            >
              {removing === item.id ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Trash2 className="size-3" />
              )}
            </button>
          </div>
        ))}
        {!items.length ? (
          <p className="py-6 text-center text-[0.65rem] text-muted-foreground">
            No {plural} yet.
          </p>
        ) : null}
      </div>
    </section>
  );
}

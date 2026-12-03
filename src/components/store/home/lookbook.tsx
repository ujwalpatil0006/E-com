"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Plus, X } from "lucide-react";

import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ProductCard } from "@/server/repositories/catalog";

export type LookbookHotspot = {
  /** Percentage position over the frame. */
  x: number;
  y: number;
  label: string;
  product: ProductCard;
};

export type LookbookLook = {
  id: string;
  label: string;
  caption: string;
  image: string;
  alt: string;
  hotspots: LookbookHotspot[];
};

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Editorial lookbook: campaign frames annotated with hotspots that open a
 * product preview. Products are passed from the server so the shop-the-look
 * links always resolve to real catalogue entries.
 */
export function Lookbook({ looks }: { looks: LookbookLook[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
      {looks.map((look) => (
        <LookFrame
          key={look.id}
          look={look}
          openId={openId}
          onOpen={setOpenId}
        />
      ))}
    </div>
  );
}

function LookFrame({
  look,
  openId,
  onOpen,
}: {
  look: LookbookLook;
  openId: string | null;
  onOpen: (id: string | null) => void;
}) {
  const reduceMotion = useReducedMotion();
  const active = look.hotspots.find((hotspot) => `${look.id}-${hotspot.label}` === openId) ?? null;

  return (
    <figure className="group">
      <div className="relative aspect-[3/4] overflow-hidden bg-muted">
        <Image
          src={look.image}
          alt={look.alt}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-[1.5s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
        />

        {look.hotspots.map((hotspot) => {
          const id = `${look.id}-${hotspot.label}`;
          const isOpen = openId === id;

          return (
            <div
              key={id}
              className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
            >
              <button
                type="button"
                onClick={() => onOpen(isOpen ? null : id)}
                aria-label={`${hotspot.label} — ${hotspot.product.name}`}
                aria-expanded={isOpen}
                aria-controls={`look-preview-${id}`}
                className={cn(
                  "relative grid size-8 place-items-center rounded-full border text-[0.6rem] tracking-normal tabular-nums transition-colors sm:size-9",
                  isOpen
                    ? "border-ink bg-ink text-ivory"
                    : "border-ink/30 bg-ivory/90 text-ink backdrop-blur-sm hover:border-ink hover:bg-ivory",
                )}
              >
                {isOpen ? <X className="size-3" /> : <Plus className="size-3 stroke-[1.6]" />}
                {!isOpen ? (
                  <span
                    aria-hidden
                    className="absolute inset-0 animate-ping rounded-full border border-ivory/70 opacity-60 [animation-duration:2.8s] motion-reduce:animate-none"
                  />
                ) : null}
              </button>
            </div>
          );
        })}

        <AnimatePresence>
          {active ? (
            <motion.div
              id={`look-preview-${look.id}-${active.label}`}
              initial={reduceMotion ? undefined : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: 8 }}
              transition={{ duration: 0.4, ease }}
              className="absolute inset-x-2 bottom-2 z-20 border border-ink/10 bg-ivory p-2 sm:inset-x-3 sm:bottom-3 sm:p-3"
            >
              <div className="flex items-center gap-2 sm:gap-3">
                <span className="relative size-10 shrink-0 overflow-hidden bg-muted sm:size-14">
                  <Image
                    src={active.product.image}
                    alt={active.product.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.5rem] tracking-[0.2em] text-stone uppercase sm:text-[0.55rem]">
                    {active.product.brand}
                  </p>
                  <p className="mt-0.5 truncate text-[0.68rem] text-ink sm:text-xs">
                    {active.product.name}
                  </p>
                  <p className="mt-0.5 text-[0.68rem] tabular-nums text-ink sm:text-xs">
                    {formatCurrency(active.product.price)}
                  </p>
                </div>
                <Link
                  href={`/product/${active.product.slug}`}
                  aria-label={`View ${active.product.name}`}
                  className="grid size-7 shrink-0 place-items-center border border-ink/20 text-ink transition-colors hover:bg-ink hover:text-ivory"
                >
                  <ArrowUpRight className="size-3.5 stroke-[1.5]" />
                </Link>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <figcaption className="mt-3">
        <p className="text-[0.55rem] tracking-[0.24em] text-stone uppercase">{look.label}</p>
        <p className="mt-1 text-[0.7rem] leading-relaxed text-ink/80">{look.caption}</p>
      </figcaption>
    </figure>
  );
}

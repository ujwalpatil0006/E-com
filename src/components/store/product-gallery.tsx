"use client";

import { useState } from "react";
import Image from "next/image";
import { Expand } from "lucide-react";

import { cn } from "@/lib/utils";

export function ProductGallery({
  images,
  name,
  badge,
}: {
  images: { id: string; url: string; alt: string | null }[];
  name: string;
  badge?: string;
}) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  return (
    <div className="grid gap-3 sm:grid-cols-[76px_1fr]">
      <div className="order-2 flex gap-2 overflow-x-auto sm:order-1 sm:flex-col sm:overflow-visible">
        {images.map((image, index) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setActive(index)}
            className={cn(
              "relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-muted transition-colors sm:w-full",
              index === active ? "border-ink" : "border-transparent hover:border-border",
            )}
            aria-label={`View ${name} image ${index + 1}`}
          >
            <Image
              src={image.url}
              alt={image.alt ?? name}
              fill
              sizes="76px"
              className="object-cover"
            />
          </button>
        ))}
      </div>

      <div className="group relative order-1 aspect-[4/5] overflow-hidden rounded-2xl bg-muted sm:order-2">
        {current ? (
          <Image
            src={current.url}
            alt={current.alt ?? name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 46vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : null}
        {badge ? (
          <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[0.65rem] font-semibold tracking-[0.1em] text-ink uppercase backdrop-blur">
            {badge}
          </span>
        ) : null}
        <span className="absolute right-3 bottom-3 grid size-8 place-items-center rounded-full bg-white/90 text-ink opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
          <Expand className="size-4" />
        </span>
        <div className="absolute bottom-3 left-3 flex gap-1.5 sm:hidden">
          {images.map((image, index) => (
            <span
              key={image.id}
              className={cn(
                "size-1.5 rounded-full bg-white/50",
                index === active && "w-4 bg-white",
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

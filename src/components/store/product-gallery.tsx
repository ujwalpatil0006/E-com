"use client";

import { useState } from "react";
import Image from "next/image";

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

  return (
    <div className="grid gap-4">
      <div className="group relative aspect-[4/5] overflow-hidden bg-muted">
        {images.map((image, index) => (
          <Image
            key={image.id}
            src={image.url}
            alt={image.alt ?? name}
            fill
            priority={index === 0}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className={cn(
              "object-cover transition-all duration-[1.1s] ease-[cubic-bezier(0.16,1,0.3,1)]",
              index === active ? "scale-100 opacity-100" : "scale-[1.02] opacity-0",
              "group-hover:scale-[1.015]",
            )}
          />
        ))}

        {badge ? (
          <span className="absolute top-4 left-4 text-[0.58rem] tracking-[0.24em] text-ink uppercase">
            {badge}
          </span>
        ) : null}

        {images.length > 1 ? (
          <span className="absolute right-4 bottom-4 text-[0.58rem] tracking-[0.2em] text-ivory uppercase">
            {active + 1} / {images.length}
          </span>
        ) : null}
      </div>

      {images.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto pb-1 sm:gap-3">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`View ${name} image ${index + 1}`}
              aria-current={index === active}
              className={cn(
                "relative aspect-[4/5] w-16 shrink-0 overflow-hidden bg-muted opacity-60 transition-opacity sm:w-20",
                index === active ? "opacity-100" : "hover:opacity-90",
              )}
            >
              <Image
                src={image.url}
                alt=""
                fill
                sizes="80px"
                className="object-cover"
              />
              <span
                aria-hidden
                className={cn(
                  "absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-ink transition-transform duration-500",
                  index === active && "scale-x-100",
                )}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

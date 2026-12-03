"use client";

import { useRef, useState } from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";

export function ProductGallery({
  images,
  name,
  badge,
  selectedColor,
}: {
  images: { id: string; url: string; alt: string | null; color: string | null }[];
  name: string;
  badge?: string;
  selectedColor?: string | null;
}) {
  const [active, setActive] = useState(0);
  const zoomRef = useRef<HTMLDivElement>(null);

  /** Colour-tagged shots first, then the shared editorial frames. */
  const matching = selectedColor ? images.filter((image) => image.color === selectedColor) : [];
  const shared = images.filter((image) => !image.color);
  const visible = matching.length ? [...matching, ...shared] : images;
  const current = visible[Math.min(active, visible.length - 1)];

  /** Desktop zoom: the origin follows the cursor so detail stays under the pointer. */
  function trackPointer(event: React.PointerEvent<HTMLDivElement>) {
    const frame = zoomRef.current;
    if (!frame || event.pointerType === "touch") return;

    const rect = frame.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    frame.style.setProperty("--zoom-x", `${x}%`);
    frame.style.setProperty("--zoom-y", `${y}%`);
  }

  return (
    <div className="grid gap-4">
      <div
        ref={zoomRef}
        onPointerMove={trackPointer}
        className="group relative aspect-[4/5] overflow-hidden bg-muted md:cursor-zoom-in"
      >
        {visible.map((image, index) => (
          <Image
            key={image.id}
            src={image.url}
            alt={image.alt ?? name}
            fill
            priority={index === 0}
            quality={90}
            sizes="(max-width: 1024px) 100vw, 50vw"
            style={{ transformOrigin: "var(--zoom-x, 50%) var(--zoom-y, 50%)" }}
            className={cn(
              "object-cover transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
              index === active
                ? "scale-100 opacity-100 md:group-hover:scale-[1.75]"
                : "pointer-events-none scale-[1.02] opacity-0",
            )}
          />
        ))}

        {badge ? (
          <span className="absolute top-4 left-4 text-[0.58rem] tracking-[0.24em] text-ink uppercase">
            {badge}
          </span>
        ) : null}

        {selectedColor ? (
          <span className="absolute right-4 bottom-4 text-[0.58rem] tracking-[0.2em] text-ivory uppercase">
            {selectedColor}
            {visible.length > 1 ? ` · ${active + 1} / ${visible.length}` : ""}
          </span>
        ) : visible.length > 1 ? (
          <span className="absolute right-4 bottom-4 text-[0.58rem] tracking-[0.2em] text-ivory uppercase">
            {active + 1} / {visible.length}
          </span>
        ) : null}

        <span className="pointer-events-none absolute bottom-4 left-4 hidden text-[0.55rem] tracking-[0.22em] text-ivory uppercase md:group-hover:hidden md:block">
          Hover to zoom
        </span>
      </div>

      {visible.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto pb-1 sm:gap-3">
          {visible.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`View ${name}${current?.color ? ` in ${current.color}` : ""} image ${index + 1}`}
              aria-current={index === active}
              className={cn(
                "relative aspect-[4/5] w-16 shrink-0 overflow-hidden bg-muted opacity-60 transition-opacity sm:w-20",
                index === active ? "opacity-100" : "hover:opacity-90",
              )}
            >
              <Image src={image.url} alt="" fill quality={80} sizes="80px" className="object-cover" />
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

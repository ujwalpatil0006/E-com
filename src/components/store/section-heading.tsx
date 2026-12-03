import Link from "next/link";

import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel = "View all",
  className,
  children,
  size = "md",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
  children?: React.ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className="eyebrow flex items-center gap-3 text-stone">
            <span aria-hidden className="h-px w-8 bg-ink/25" />
            {eyebrow}
          </p>
        ) : null}
        <h2
          className={cn(
            "mt-4",
            size === "lg"
              ? "display-lg"
              : size === "sm"
                ? "font-heading text-[1.6rem] leading-tight sm:text-[2rem]"
                : "display-md",
          )}
        >
          {title}
        </h2>
        {description ? (
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone">{description}</p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-6">
        {children}
        {href ? (
          <Link
            href={href}
            className="link-underline inline-flex items-center gap-2 text-[0.66rem] tracking-[0.22em] uppercase"
          >
            {linkLabel}
            <span aria-hidden>→</span>
          </Link>
        ) : null}
      </div>
    </div>
  );
}

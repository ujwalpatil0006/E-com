import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      role="img"
      aria-label="VELORA monogram"
      className={cn("size-8", className)}
      fill="none"
    >
      <path
        d="M5 6.5 16 26 27 6.5"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="square"
      />
      <path d="M12.5 6.5 16 12.7l3.5-6.2" stroke="currentColor" strokeWidth="0.7" opacity="0.5" />
    </svg>
  );
}

export function Logo({
  className,
  markClassName,
  showMark = false,
}: {
  className?: string;
  markClassName?: string;
  showMark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      {showMark ? <LogoMark className={markClassName} /> : null}
      <span className="font-heading text-[1.35rem] leading-none tracking-[0.4em] uppercase">
        Velora
      </span>
    </span>
  );
}

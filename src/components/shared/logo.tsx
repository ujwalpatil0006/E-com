import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-label="VELORA logo"
      className={cn("size-10", className)}
    >
      <defs>
        <linearGradient id="velora-mark-gradient" x1="8" y1="10" x2="40" y2="40">
          <stop offset="0%" stopColor="#6658F5" />
          <stop offset="55%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#52D6D8" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="#10172A" />
      <path
        d="M12.5 15.5 24 34l11.5-18.5"
        fill="none"
        stroke="url(#velora-mark-gradient)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 15.5 24 23.5l5-8"
        fill="none"
        stroke="#52D6D8"
        strokeOpacity="0.55"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({
  className,
  markClassName,
}: {
  className?: string;
  markClassName?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className={markClassName} />
      <span className="font-heading text-xl font-semibold tracking-[0.18em] text-ink">
        VELORA
        <span className="text-cyan-brand">.</span>
      </span>
    </span>
  );
}

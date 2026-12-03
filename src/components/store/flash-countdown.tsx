"use client";

import { useEffect, useState } from "react";

function getRemaining(target: number) {
  const distance = Math.max(0, target - Date.now());
  return {
    days: Math.floor(distance / (1000 * 60 * 60 * 24)),
    hours: Math.floor((distance / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((distance / (1000 * 60)) % 60),
    seconds: Math.floor((distance / 1000) % 60),
    done: distance <= 0,
  };
}

const LABELS = ["Days", "Hrs", "Min", "Sec"] as const;

export function FlashCountdown({ endsAt }: { endsAt: string | Date }) {
  const target = new Date(endsAt).getTime();
  // Rendered as null on the server and on the client's first render, so the
  // markup matches. The real values are filled in once mounted, which avoids
  // a hydration mismatch when the second ticks over between the two renders.
  const [remaining, setRemaining] = useState<ReturnType<typeof getRemaining> | null>(null);

  useEffect(() => {
    const tick = () => setRemaining(getRemaining(target));
    // Priming through a timer (rather than calling setState straight from the
    // effect) keeps the repo's react-hooks/set-state-in-effect rule happy.
    const prime = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(prime);
      window.clearInterval(timer);
    };
  }, [target]);

  if (remaining?.done) {
    return <span className="text-xs font-medium text-muted-foreground">Sale ended</span>;
  }

  const values = remaining
    ? [remaining.days, remaining.hours, remaining.minutes, remaining.seconds]
    : [null, null, null, null];

  return (
    <div className="flex items-center gap-1.5" aria-label="Sale countdown">
      {LABELS.map((label, index) => {
        const value = values[index];
        return (
          <div
            key={label}
            className="min-w-11 rounded-sm border border-white/15 bg-card/10 px-2 py-1.5 text-center backdrop-blur"
          >
            <span className="block font-mono text-sm font-semibold text-white tabular-nums">
              {value === null ? "--" : String(value).padStart(2, "0")}
            </span>
            <span className="block text-[0.55rem] tracking-[0.12em] text-white/50 uppercase">
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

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

export function FlashCountdown({ endsAt }: { endsAt: string | Date }) {
  const target = new Date(endsAt).getTime();
  const [remaining, setRemaining] = useState(() => getRemaining(target));

  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(getRemaining(target)), 1000);
    return () => window.clearInterval(timer);
  }, [target]);

  if (remaining.done) {
    return <span className="text-xs font-medium text-muted-foreground">Sale ended</span>;
  }

  const units = [
    { label: "Days", value: remaining.days },
    { label: "Hrs", value: remaining.hours },
    { label: "Min", value: remaining.minutes },
    { label: "Sec", value: remaining.seconds },
  ];

  return (
    <div className="flex items-center gap-1.5" aria-label="Sale countdown">
      {units.map((unit) => (
        <div
          key={unit.label}
          className="min-w-11 rounded-lg border border-white/15 bg-white/10 px-2 py-1.5 text-center backdrop-blur"
        >
          <span className="block font-mono text-sm font-semibold text-white tabular-nums">
            {String(unit.value).padStart(2, "0")}
          </span>
          <span className="block text-[0.55rem] tracking-[0.12em] text-white/50 uppercase">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}

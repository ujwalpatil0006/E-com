import Link from "next/link";
import { ArrowLeft, ShieldCheck, Sparkles, Truck } from "lucide-react";

import { LogoMark } from "@/components/shared/logo";

const points = [
  { icon: Sparkles, text: "Curated drops from independent studios" },
  { icon: Truck, text: "Free express shipping over ₹999" },
  { icon: ShieldCheck, text: "Easy 7-day returns, no questions asked" },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(circle at 18% 20%, rgba(102,88,245,0.55), transparent 42%), radial-gradient(circle at 82% 78%, rgba(82,214,216,0.35), transparent 45%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "radial-gradient(circle at center, black, transparent 78%)",
          }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-3">
            <LogoMark className="size-11" />
            <span className="font-heading text-xl font-semibold tracking-[0.18em]">
              VELORA<span className="text-cyan-brand">.</span>
            </span>
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm text-white/70 transition-colors hover:text-white"
          >
            <ArrowLeft className="size-4" />
            Continue shopping
          </Link>
        </div>

        <div className="relative z-10 max-w-lg">
          <p className="mb-5 font-mono text-xs tracking-[0.32em] text-cyan-brand uppercase">
            Members only
          </p>
          <h1 className="font-heading text-5xl leading-[1.04] font-semibold tracking-tight">
            Your next favourite thing is waiting.
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-white/65">
            Sign in to unlock members pricing, wishlist sync, order tracking and early access to
            every drop.
          </p>
          <ul className="mt-10 space-y-4">
            {points.map((point) => (
              <li key={point.text} className="flex items-center gap-3 text-sm text-white/75">
                <span className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/5">
                  <point.icon className="size-4 text-cyan-brand" />
                </span>
                {point.text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 flex items-center gap-6 text-xs text-white/45">
          <span className="font-mono tracking-[0.2em] uppercase">Est. 2026</span>
          <span className="h-px flex-1 bg-white/10" />
          <span>Wear the future.</span>
        </div>
      </div>

      <div className="relative flex flex-col">
        <div className="flex items-center justify-between px-6 py-6 lg:px-12">
          <Link href="/" className="inline-flex items-center gap-2 lg:hidden">
            <LogoMark className="size-9" />
            <span className="font-heading text-lg font-semibold tracking-[0.16em] text-ink">
              VELORA<span className="text-cyan-brand">.</span>
            </span>
          </Link>
          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back home
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-6 pb-16 lg:px-12">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}

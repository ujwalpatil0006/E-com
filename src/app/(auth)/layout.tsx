import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Logo, LogoMark } from "@/components/shared/logo";

const points = [
  "Private previews before every collection",
  "Saved pieces, addresses and order history",
  "Complimentary express shipping, always",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1.02fr_1fr]">
      <div className="relative hidden bg-ink p-12 text-ivory lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="VELORA home">
            <Logo />
          </Link>
          <Link
            href="/shop"
            className="link-underline inline-flex items-center gap-1.5 text-[0.62rem] tracking-[0.22em] uppercase"
          >
            <ArrowLeft className="size-3.5 stroke-[1.4]" />
            Continue shopping
          </Link>
        </div>

        <div className="max-w-lg">
          <p className="eyebrow text-ivory/50">Members only</p>
          <h1 className="display-lg mt-6">
            Members are
            <br />
            first.
          </h1>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-ivory/60">
            An account unlocks members pricing, wishlist sync, reserved pieces and first access to
            every drop the house releases.
          </p>
          <ul className="mt-10 space-y-3">
            {points.map((point) => (
              <li
                key={point}
                className="flex items-center gap-4 border-b border-ivory/12 pb-3 text-[0.8rem] text-ivory/70"
              >
                <span aria-hidden className="size-1 bg-ivory/60" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center gap-6 text-[0.58rem] tracking-[0.24em] text-ivory/40 uppercase">
          <span>Est. 2026</span>
          <span className="h-px flex-1 bg-ivory/15" />
          <span>Wear the future</span>
        </div>
      </div>

      <div className="relative flex flex-col">
        <div className="flex items-center justify-between px-6 py-6 lg:px-12">
          <Link href="/" className="inline-flex items-center gap-2 lg:hidden" aria-label="VELORA home">
            <LogoMark className="size-6" />
            <span className="font-heading text-lg tracking-[0.34em] uppercase">Velora</span>
          </Link>
          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-1.5 text-[0.62rem] tracking-[0.2em] text-stone uppercase transition-colors hover:text-ink"
          >
            <ArrowLeft className="size-3.5 stroke-[1.4]" />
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

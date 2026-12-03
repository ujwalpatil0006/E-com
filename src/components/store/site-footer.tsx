import Link from "next/link";
import { ArrowUpRight, AtSign, Briefcase, Camera, ShieldCheck, Truck, Undo2 } from "lucide-react";

import { LogoMark } from "@/components/shared/logo";
import { siteConfig } from "@/config/site";

const guarantees = [
  { icon: Truck, title: "Free express shipping", copy: "On orders over ₹999" },
  { icon: Undo2, title: "7-day easy returns", copy: "No questions asked" },
  { icon: ShieldCheck, title: "Secure checkout", copy: "Encrypted payments" },
];

const socialIcons = {
  Instagram: Camera,
  X: AtSign,
  LinkedIn: Briefcase,
};

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-white">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid gap-4 border-b border-border py-8 sm:grid-cols-3">
          {guarantees.map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted">
                <item.icon className="size-[1.1rem] text-ink" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.copy}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <LogoMark className="size-10" />
              <span className="font-heading text-xl font-semibold tracking-[0.18em] text-ink">
                VELORA<span className="text-cyan-brand">.</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              A curated marketplace where considered design meets intelligent shopping. Built for
              people who want fewer, better things.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {siteConfig.socials.map((social) => {
                const Icon = socialIcons[social.title as keyof typeof socialIcons] ?? ArrowUpRight;
                return (
                  <Link
                    key={social.title}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.title}
                    className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-ink hover:text-ink"
                  >
                    <Icon className="size-4" />
                  </Link>
                );
              })}
            </div>
          </div>

          <FooterColumn title="Shop" links={siteConfig.footer.shop} />
          <FooterColumn title="Help" links={siteConfig.footer.help} />
          <FooterColumn title="Company" links={siteConfig.footer.company} />
        </div>

        <div className="flex flex-col gap-4 border-t border-border py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {siteConfig.copyrightYear} {siteConfig.name}. All rights reserved.
            <span className="mx-2 hidden text-border sm:inline">|</span>
            <span className="block sm:inline">Made for the next generation of retail.</span>
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-mono text-[0.65rem] tracking-[0.14em] uppercase">Secure payments</span>
            <span className="rounded border border-border px-2 py-1 font-semibold">UPI</span>
            <span className="rounded border border-border px-2 py-1 font-semibold">VISA</span>
            <span className="rounded border border-border px-2 py-1 font-semibold">MC</span>
            <span className="rounded border border-border px-2 py-1 font-semibold">COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: readonly { title: string; href: string }[];
}) {
  return (
    <div>
      <p className="text-[0.7rem] font-semibold tracking-[0.2em] text-ink uppercase">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.title}>
            <Link
              href={link.href}
              className="text-sm text-muted-foreground transition-colors hover:text-ink"
            >
              {link.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

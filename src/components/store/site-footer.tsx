import Link from "next/link";

import { LogoMark } from "@/components/shared/logo";
import { siteConfig } from "@/config/site";
import { formatCurrency } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";

const socialIcons = {
  Instagram: "@",
  X: "X",
  LinkedIn: "in",
};

export function SiteFooter() {
  const services = [
    {
      label: "Shipping",
      title: `Free express over ${formatCurrency(FREE_SHIPPING_THRESHOLD)}`,
      note: "Dispatched within 24 hours · 2–5 working days across India.",
    },
    {
      label: "Returns",
      title: "7-day free returns",
      note: "Doorstep collection, refunds processed within three working days.",
    },
    {
      label: "Payments",
      title: "Secure UPI & cards",
      note: "UPI, Visa, Mastercard and RuPay through encrypted checkout.",
    },
    {
      label: "Client care",
      title: siteConfig.supportEmail,
      note: "Monday – Saturday, 9am – 7pm IST. Replies within one working day.",
    },
  ];

  const columns = [
    {
      title: "Shop",
      links: [
        { title: "New collection", href: "/shop?sort=newest" },
        { title: "Women", href: "/shop?category=women" },
        { title: "Men", href: "/shop?category=men" },
        { title: "Accessories", href: "/shop?category=accessories" },
      ],
    },
    {
      title: "Client care",
      links: [
        { title: "Track order", href: "/account/orders" },
        { title: "Shipping & returns", href: "/faq" },
        { title: "Contact", href: "/contact" },
        { title: "FAQ", href: "/faq" },
      ],
    },
    {
      title: "The house",
      links: [
        { title: "About VELORA", href: "/about" },
        { title: "Journal", href: "/journal" },
        { title: "Privacy", href: "/about#privacy" },
        { title: "Terms", href: "/about#terms" },
      ],
    },
  ];

  return (
    <footer className="mt-auto border-t border-ink/10 bg-ivory text-ink">
      <div className="container-page">
        <div className="grid gap-12 py-14 lg:grid-cols-[1.15fr_1.85fr] lg:py-20">
          <div className="max-w-sm">
            <p className="eyebrow text-stone">The list</p>
            <p className="mt-4 font-heading text-[1.9rem] leading-[1.05] sm:text-[2.3rem]">
              Be first to the collection.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-stone">
              Members receive private previews, campaign stories and first access to every drop.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/register"
                className="inline-flex h-11 items-center justify-center bg-ink px-7 text-[0.66rem] tracking-[0.22em] text-ivory uppercase transition-opacity hover:opacity-85"
              >
                Join the list
              </Link>
              <Link
                href="/login"
                className="link-underline inline-flex h-11 items-center text-[0.66rem] tracking-[0.22em] uppercase"
              >
                Sign in
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:justify-items-end">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="eyebrow text-stone">{column.title}</p>
                <ul className="mt-5 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.title}>
                      <Link
                        href={link.href}
                        className="link-underline text-[0.78rem] text-ink/80 transition-colors hover:text-ink"
                      >
                        {link.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-8 border-t border-ink/10 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {services.map((service) => (
            <div key={service.label}>
              <p className="eyebrow text-stone">{service.label}</p>
              <p className="mt-2.5 text-[0.86rem] leading-snug text-ink">{service.title}</p>
              <p className="mt-1.5 text-[0.72rem] leading-relaxed text-stone">{service.note}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-5 border-t border-ink/10 py-7 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" aria-label="VELORA home" className="flex items-center gap-3">
            <LogoMark className="size-5 shrink-0 text-ink" />
            <span className="font-heading text-[0.95rem] tracking-[0.34em] uppercase">
              {siteConfig.name}
            </span>
          </Link>
          <p className="text-[0.68rem] leading-relaxed tracking-[0.08em] text-stone">
            Studio in Mumbai, India — shipping nationwide. Write to{" "}
            <a href={`mailto:${siteConfig.supportEmail}`} className="link-underline text-ink">
              {siteConfig.supportEmail}
            </a>
          </p>
        </div>

        <div className="flex flex-col gap-5 border-t border-ink/10 py-6 text-[0.68rem] tracking-[0.08em] text-stone sm:flex-row sm:items-center sm:justify-between">
          <p className="uppercase">
            © {siteConfig.copyrightYear} {siteConfig.name} — All rights reserved
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <span className="uppercase">India · INR ₹</span>
            <span className="hidden h-3 w-px bg-ink/15 sm:block" />
            <div className="flex items-center gap-3">
              {siteConfig.socials.map((social) => (
                <Link
                  key={social.title}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.title}
                  className="link-underline text-[0.68rem] tracking-[0.16em] uppercase"
                >
                  {socialIcons[social.title as keyof typeof socialIcons] ?? social.title}
                </Link>
              ))}
            </div>
            <span className="hidden h-3 w-px bg-ink/15 sm:block" />
            <span className="uppercase">UPI · Visa · Mastercard</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

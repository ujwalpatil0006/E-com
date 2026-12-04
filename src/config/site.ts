export const siteConfig = {
  name: "VELORA",
  tagline: "Wear the future.",
  description:
    "VELORA is a premium fashion and technology marketplace where curated design meets intelligent shopping.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  copyrightYear: 2026,
  locale: "en_IN",
  currency: "INR",
  supportEmail: "care@velora.shop",
  nav: [
    { title: "New Arrivals", href: "/shop?sort=newest" },
    { title: "Women", href: "/shop?category=women" },
    { title: "Men", href: "/shop?category=men" },
    { title: "Accessories", href: "/shop?category=accessories" },
    { title: "Collections", href: "/shop" },
    { title: "Sale", href: "/deals" },
  ],
  footer: {
    shop: [
      { title: "All Products", href: "/shop" },
      { title: "New Arrivals", href: "/shop?sort=newest" },
      { title: "Best Sellers", href: "/shop?sort=popular" },
      { title: "Flash Deals", href: "/deals" },
    ],
    help: [
      { title: "Track Order", href: "/account/orders" },
      { title: "Returns & Refunds", href: "/account/returns" },
      { title: "Shipping Info", href: "/shipping" },
      { title: "Contact Us", href: "/contact" },
    ],
    company: [
      { title: "About VELORA", href: "/about" },
      { title: "Careers", href: "/careers" },
      { title: "Privacy Policy", href: "/privacy" },
      { title: "Terms of Service", href: "/terms" },
    ],
  },
  socials: [
    { title: "Instagram", href: "https://instagram.com" },
    { title: "X", href: "https://x.com" },
    { title: "LinkedIn", href: "https://linkedin.com" },
  ],
} as const;

export type SiteConfig = typeof siteConfig;

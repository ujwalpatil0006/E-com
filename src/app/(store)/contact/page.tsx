import type { Metadata } from "next";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Reach the VELORA client care team for orders, sizing, alterations and returns.",
};

const channels = [
  {
    label: "Client care",
    value: siteConfig.supportEmail,
    href: `mailto:${siteConfig.supportEmail}`,
    note: "Monday to Saturday, 9am – 7pm IST. We reply within one working day.",
  },
  {
    label: "Order enquiries",
    value: "Track your order",
    href: "/account/orders",
    note: "Live status, delivery estimates and cancellations for every order.",
  },
  {
    label: "Returns",
    value: "Start a return",
    href: "/account/returns",
    note: "Seven days from delivery, free collection, refund within three working days.",
  },
];

export default function ContactPage() {
  return (
    <div className="container-editorial py-16 lg:py-24">
      <p className="eyebrow text-stone">Client care</p>
      <SplitText
        as="h1"
        text="We are here to help."
        className="display-lg mt-6 max-w-2xl"
      />

      <div className="mt-14 grid gap-12 border-t border-ink/10 pt-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <p className="max-w-sm text-sm leading-7 text-stone">
            Questions about fit, fabric, an alteration or a delivery? Write to us — a person, not a
            bot, will answer.
          </p>
          <a
            href={`mailto:${siteConfig.supportEmail}`}
            className="mt-8 inline-flex h-12 items-center bg-ink px-8 text-[0.64rem] tracking-[0.24em] text-ivory uppercase transition-opacity hover:opacity-85"
          >
            Email client care
          </a>

          <dl className="mt-10 space-y-4 border-t border-ink/10 pt-8 text-[0.78rem]">
            <div className="flex items-baseline justify-between gap-6">
              <dt className="text-[0.6rem] tracking-[0.18em] text-stone uppercase">Studio</dt>
              <dd className="text-right">Mumbai, India</dd>
            </div>
            <div className="flex items-baseline justify-between gap-6">
              <dt className="text-[0.6rem] tracking-[0.18em] text-stone uppercase">Hours</dt>
              <dd className="text-right">Mon – Sat, 9am – 7pm IST</dd>
            </div>
            <div className="flex items-baseline justify-between gap-6">
              <dt className="text-[0.6rem] tracking-[0.18em] text-stone uppercase">Press</dt>
              <dd className="text-right">{siteConfig.supportEmail}</dd>
            </div>
          </dl>
        </div>

        <div className="space-y-8">
          {channels.map((channel, index) => (
            <Reveal key={channel.label} delay={index * 0.07}>
              <Link
                href={channel.href}
                className="group block border-b border-ink/10 pb-6 transition-colors hover:border-ink"
              >
                <p className="text-[0.58rem] tracking-[0.24em] text-stone uppercase">
                  {channel.label}
                </p>
                <p className="mt-3 flex items-baseline justify-between gap-4 font-heading text-2xl">
                  {channel.value}
                  <span
                    aria-hidden
                    className="text-sm transition-transform duration-500 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </p>
                <p className="mt-2 text-[0.78rem] leading-6 text-stone">{channel.note}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}

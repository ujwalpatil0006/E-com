import type { Metadata } from "next";
import Link from "next/link";

import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Client care",
  description:
    "Shipping, returns, sizing and payment answers for VELORA orders, plus how to reach the client care team.",
};

const groups = [
  {
    id: "shipping",
    title: "Shipping",
    items: [
      {
        q: "How long does delivery take?",
        a: "Express orders arrive in 2–4 working days across India. Orders placed before 2pm IST ship the same day; later orders ship the next morning.",
      },
      {
        q: "Is shipping complimentary?",
        a: "Express shipping is complimentary on every order above ₹999. Below that, a flat ₹99 applies. International delivery is available at checkout where shown.",
      },
      {
        q: "Can I change my delivery address?",
        a: "Write to client care within two hours of ordering. Once a piece is with the courier we can redirect it, but the change may add a day.",
      },
    ],
  },
  {
    id: "returns",
    title: "Returns & exchanges",
    items: [
      {
        q: "What is your returns window?",
        a: "Seven days from delivery. Pieces must be unworn, unwashed and returned with the tags attached and the original packaging.",
      },
      {
        q: "How do refunds work?",
        a: "Refunds are issued to the original payment method within three working days of the piece reaching our studio. Exchanges are shipped immediately.",
      },
      {
        q: "Are sale pieces returnable?",
        a: "Private sale and final-sale pieces are exchangeable but not refundable. This is stated on the product page before checkout.",
      },
    ],
  },
  {
    id: "sizing",
    title: "Sizing & fit",
    items: [
      {
        q: "How do VELORA pieces fit?",
        a: "Our ready-to-wear is cut to an intentional silhouette. If you are between sizes and prefer a closer fit, take the smaller size; for a relaxed line, take the larger.",
      },
      {
        q: "Where can I find measurements?",
        a: "Each product page lists the materials and construction notes, and the size selector shows every size produced for that style. For exact garment measurements, write to client care with the piece name.",
      },
      {
        q: "Do you offer alterations?",
        a: "Yes. Hemming and basic alterations are complimentary on tailoring purchased directly from VELORA — bring the piece to the studio or write to us.",
      },
    ],
  },
  {
    id: "payments",
    title: "Payments & security",
    items: [
      {
        q: "Which payment methods do you accept?",
        a: "UPI, Visa, Mastercard, RuPay, net banking and cash on delivery. All card data is handled by our payment partner, never stored on our servers.",
      },
      {
        q: "Is checkout secure?",
        a: "Every payment is authorised through an encrypted gateway and verified by signature on our server before an order is confirmed.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="container-editorial py-16 lg:py-24">
      <p className="eyebrow text-stone">Client care</p>
      <h1 className="display-lg mt-6 max-w-2xl">Everything you might ask.</h1>
      <p className="mt-6 max-w-md text-sm leading-7 text-stone">
        If your question is not answered here, write to{" "}
        <a href={`mailto:${siteConfig.supportEmail}`} className="link-underline text-ink">
          {siteConfig.supportEmail}
        </a>{" "}
        and a person will reply within one working day.
      </p>

      <div className="mt-16 space-y-14">
        {groups.map((group) => (
          <section key={group.id} id={group.id} className="scroll-mt-28">
            <h2 className="font-heading text-[1.6rem]">{group.title}</h2>
            <div className="mt-4 border-t border-ink/10">
              {group.items.map((item) => (
                <details key={item.q} className="group border-b border-ink/10">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5">
                    <span className="text-[0.88rem] text-ink">{item.q}</span>
                    <span
                      aria-hidden
                      className="shrink-0 text-stone transition-transform duration-300 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="max-w-2xl pb-6 text-sm leading-7 text-stone">{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-16 flex flex-wrap items-center gap-6 border-t border-ink/10 pt-10">
        <Link
          href="/contact"
          className="inline-flex h-11 items-center bg-ink px-7 text-[0.62rem] tracking-[0.22em] text-ivory uppercase transition-opacity hover:opacity-85"
        >
          Contact client care
        </Link>
        <Link
          href="/account/orders"
          className="link-underline text-[0.62rem] tracking-[0.22em] uppercase"
        >
          Track an order
        </Link>
      </div>
    </div>
  );
}

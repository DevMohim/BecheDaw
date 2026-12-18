// app/terms/page.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | BecheDaw",
  description: "The terms and conditions for using the BecheDaw marketplace.",
};

// Update these values before launch
const LAST_UPDATED = "December 19, 2026";
const CONTACT_EMAIL = "support@example.com";

const sections = [
  {
    title: "1. About BecheDaw",
    body: [
      "BecheDaw.com is an online marketplace that lets people buy and sell pre-owned goods. BecheDaw provides the platform and does not own the items listed by sellers.",
    ],
  },
  {
    title: "2. Accounts",
    body: [
      "You must provide accurate information when you register and keep your login details secure. You are responsible for all activity on your account.",
      "Accounts that submit false information, impersonate others, or violate these terms may be suspended or banned.",
    ],
  },
  {
    title: "3. Seller obligations",
    body: [
      "Sellers must apply for approval before listing items. Each listing must describe the item accurately, show real photos, and state a fair price.",
      "Listings for prohibited, illegal, stolen, or unsafe items are not allowed and may be removed without notice.",
    ],
  },
  {
    title: "4. Buyer obligations",
    body: [
      "Buyers must complete payment through the platform and confirm delivery honestly. Orders are subject to the seller's acceptance and availability.",
    ],
  },
  {
    title: "5. Payments and escrow",
    body: [
      "Payments are processed through our payment partners. Seller payouts are released after the buyer confirms delivery, according to the order process shown on the platform.",
      "Payments made outside the platform are not covered by these protections.",
    ],
  },
  {
    title: "6. Reviews and content",
    body: [
      "Reviews must be honest and based on a real transaction. We may remove reviews or content that are abusive, misleading, or unlawful.",
    ],
  },
  {
    title: "7. Disputes and refunds",
    body: [
      "If there is a problem with an order, contact us first. We review disputes and may cancel orders or issue refunds according to the facts and our refund process.",
    ],
  },
  {
    title: "8. Limitation of liability",
    body: [
      "BecheDaw is not responsible for the quality, legality, or condition of items sold by third parties, except where the law requires otherwise. The platform is provided on an as-is basis.",
    ],
  },
  {
    title: "9. Changes to these terms",
    body: [
      "We may update these terms from time to time. The latest version will always be posted on this page with an updated date.",
    ],
  },
  {
    title: "10. Contact",
    body: [`For questions about these terms, contact us at ${CONTACT_EMAIL}.`],
  },
];

export default function TermsPage() {
  return (
    <main className="bg-[#F8FAFC]">
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <span className="text-sm font-semibold tracking-wider text-[#16A34A] uppercase">
            Legal
          </span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
            Terms of Service
          </h1>
          <p className="mt-3 text-sm text-[#64748B]">
            Last updated: {LAST_UPDATED}
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-4xl space-y-10 px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-heading text-xl font-bold text-[#0F172A]">
              {section.title}
            </h2>
            <div className="mt-3 space-y-3">
              {section.body.map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-sm leading-7 text-[#64748B] sm:text-base"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        ))}
      </article>
    </main>
  );
}
